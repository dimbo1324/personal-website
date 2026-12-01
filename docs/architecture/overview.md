# Architecture Overview — What Is Built Now

State as of 2026-12-01: the prototype is ported to Astro with strict TypeScript, restyled
after the FacePay POS console (themes, orbital navigation, auto-hiding chrome). The archived
prototype in `docs/__arch__/reference/dmitrii-portfolio-prototype/` stays the content reference.

## Site (`src/`)

- `pages/index.astro` — placeholder page that exercises the whole stack: Tailwind
  utilities, Lucide icons, the lead form, the Turnstile widget (rendered only when
  `PUBLIC_TURNSTILE_SITE_KEY` is set) and the WhatsApp link (only when
  `PUBLIC_WHATSAPP_PHONE` is a valid number). To be replaced by the real site.
- `layouts/BaseLayout.astro` — document shell, imports `styles/global.css`
  (`@import "tailwindcss"`).
- `lib/lead.ts` — `LeadValidator`: single source of validation limits and the honeypot rule,
  used by the browser and by the Function.
- `lib/whatsapp.ts` — `WhatsAppLinkBuilder` and `WhatsAppChannel`: builds `https://wa.me/<digits>?text=…`
  and resolves the channel mode (`auto` | `real` | `stub` | `off`).
- `scripts/lead-form.ts` — `LeadFormController`: validates, posts JSON to `/api/lead`,
  reports status through `textContent`.
- `scripts/site/config/env.ts` — public build-time values: `PUBLIC_SITE_URL`,
  `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_FORM_*`, `PUBLIC_ANALYTICS_*`,
  `PUBLIC_WHATSAPP_PHONE`, `PUBLIC_WHATSAPP_MODE`, `PUBLIC_LEAD_MODE`.
- `scripts/site/data/request.ts` — `REQUEST_CONFIG` and transport settings, including
  `"demo"` transport for local demo delivery.
- `scripts/site/data/whatsapp.ts` — `WHATSAPP_CONFIG`: phone, mode and greeting key.
- `scripts/site/features/contact/PhoneReveal.ts` — on-demand phone/WhatsApp reveal
  (link or honest placeholder, no secrets in HTML).
- `scripts/site/features/request/gateways/DemoGateway.ts` — client-side demo delivery:
  validates and acknowledges without network call, selected only by `PUBLIC_LEAD_MODE=demo`.

## Navigation, chrome and themes (2026-12-01)

Ported from the FacePay POS operator console (`web/console`) and rebuilt in vanilla TS.

- Two axes of movement. The page scrolls down through its chapters (the direct children
  of `<main>`: hero, the Work deck, the dossier, the Reach deck). `components/OrbitDeck.astro`
  turns a group of sections into a horizontal ring: Work = telemetry · cases · gallery,
  Reach = contact · request. Without JavaScript every section stacks in reading order.
- `scripts/site/features/orbit/ring.ts` — pure ring maths (wrap-around, explicit direction,
  unbounded needle turn) and gesture thresholds (horizontal wheel, touch swipe).
- `features/orbit/OrbitDeck.ts` — one deck: tabs (`role="tab"`/`tabpanel`), wings, compass
  needle, arrow keys on the tablist, wheel and swipe; inactive slides are `hidden` + `inert`.
- `features/orbit/OrbitNavigator.ts` — page glue: in-page links and the URL hash open the
  slide that holds their target, ← / → turn the deck in view, `M` opens the section map.
- `features/orbit/scrollChain.ts` (pure rules) and `DeckScrollChain.ts` — the vertical reading
  path runs through every slide: the wheel and the scroll keys stop at the end of a slide, then
  turn the deck and show the next slide's start (upwards: the previous slide's end); the page
  moves on only after the last slide. Touch scrolling stays native.
- `features/orbit/SectionMap.ts` + `components/SectionMap.astro` — modal map of every section.
- `features/chrome/chromePolicy.ts` (pure rules) and `AutoHideChrome.ts` — the header and the
  bottom dock fold away while reading and return near the screen edges, on a scroll up and on
  focus; the pin in the dock keeps them (`localStorage` `dp.chrome-pinned`). State is written to
  `<html data-header data-dock>`.
- `components/Dock.astro` + `features/chrome/DockLabel.ts` — the dock: back-to-top with the
  progress ring, "you are here", the map, the ACS widget, the pin.
- `features/nav/ScrollSpy.ts` takes a `resolve` hook so a deck stands for its active slide.
- Themes: `styles/prototype/base/palette-dark.css` "Indigo Petrol" (near-black indigo, navy
  layers, petrol-green accent, sky-blue secondary) and `palette-light.css` "Daylight" (classic
  bright surfaces, navy text). A masked micro-grid backdrop lives in `base/global.css`.

## Pages Functions (`functions/`)

- `api/lead.ts` — thin `POST /api/lead` entry; delegates to `LeadApiHandler`.
- `lib/leadHandler.ts` — pipeline: Origin check → content type and size → JSON → validation
  → Turnstile → Telegram/stub delivery; stable error codes, `cache-control: no-store`,
  response field `delivery: "telegram" | "stub"`.
- `lib/turnstile.ts` — `TurnstileVerifier` (`siteverify`); `lib/telegram.ts` —
  `TelegramNotifier` (`sendMessage`); `lib/notifier.ts` — `LeadNotifier` port,
  `StubLeadNotifier` demo notifier and `createLeadNotifier()` factory; both adapters take
  an injected `fetch`.
- `lib/types.ts` — `LeadEnv`, `FetchLike`, `TurnstileResult`; `LeadEnv` now also carries
  `LEAD_DELIVERY_MODE`.
- `tsconfig.json` — Workers types; checked by `npm run typecheck`.

## Delivery and headers

- `public/_headers` — CSP (self + `challenges.cloudflare.com`), `nosniff`, referrer,
  permissions and framing policy, immutable cache for `/_astro/*`.
- `wrangler.jsonc` — Pages project config (`pages_build_output_dir: ./dist`).
- `.github/workflows/ci.yml` — runs `npm run gate` on every push and pull request;
  deployment is Cloudflare Pages' own GitHub integration.
- `.env.example` / `.dev.vars.example` — documented placeholder variables (never committed),
  including `PUBLIC_LEAD_MODE`, `PUBLIC_WHATSAPP_MODE`, `LEAD_DELIVERY_MODE`.

## Delivery, stubs and security

- Client-side demo delivery (`DemoGateway`, kind `demo`) acknowledges a validated request
  without any network call and never stores visitor data. Enabled only by explicit
  `PUBLIC_LEAD_MODE=demo`; anything else stays live.
- Server-side demo delivery (`StubLeadNotifier`, mode `stub`) acknowledges without calling
  Telegram. Enabled only by explicit `LEAD_DELIVERY_MODE=stub`; anything else keeps the real
  Telegram path, which fails closed without credentials.
- WhatsApp resolves to a real `wa.me` link only with a valid phone and mode `auto`/`real`;
  `stub` and `off` render an honest placeholder instead of a fake link.
- All three modes are off by default; no typo can turn a demo mode on.

## Tooling (`tools/xtask/`)

TypeScript task runner executed with Node's native type stripping: `gate`, `fmt`, `lint`,
`typecheck`, `test`, `build`, `sync-agents`, `install-hooks`, `commit-msg`, `doctor`. Git
hooks in `.githooks/` call it (format on commit, message check, quick gate on push).

## Tests

Vitest: `orbit-ring`, `orbit-deck` (deck and navigator), `scroll-chain`, `chrome` (chrome policy,
auto-hide, dock label, section map, deck-aware scroll spy), `whatsapp`, `phone-reveal`, `env`, `i18n-parity`, `lead-validation`,
`lead-handler` (fake `fetch`, success and every failing step), `lead-notifier`
(stub notifier, factory), `request-gateways` (demo gateway) and `xtask`
(commit messages, entry-point rule, git-clean safety).

## Assistant rules

`.ai/` modules → `CLAUDE.md` (imports) and generated `AGENTS.md`; `.claude/agents` and
`.claude/skills` mirrored to `.codex/`; `GEMINI.md` imports `AGENTS.md`.
