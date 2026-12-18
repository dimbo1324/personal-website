# Celeste: the showcase site

The site of **Celeste**, a face payment system for Android POS terminals: the shopper looks at
the camera, smiles, and the server confirms the payment. Celeste is a non-commercial project at
this stage; the site presents it as an engineering portfolio.

Static site, no backend. Every figure on it carries its source and date (`src/data/facts.ts`):
only what exists in the Celeste code and has been checked is shown as done.

## Stack

| Area          | Choice                                                         |
| ------------- | -------------------------------------------------------------- |
| Framework     | Astro 7 (static output)                                        |
| Language      | TypeScript (strict)                                            |
| Styling       | Tailwind CSS v4 (`@tailwindcss/vite`) and scoped component CSS |
| Icons         | Lucide (`@lucide/astro`)                                       |
| Interactivity | Vanilla TypeScript, no UI framework                            |
| Transitions   | Native cross-document view transitions                         |
| Contact       | Telegram and WhatsApp deep links (stubs until configured)      |

## Pages

| Path            | What it shows                                                                        |
| --------------- | ------------------------------------------------------------------------------------ |
| `/`             | The live terminal, four moves, why a smile, the checks, measured figures, the status |
| `/how-it-works` | The scroll-driven checkout and the animated payment path                             |
| `/security`     | The four-gates simulator, transport security, privacy, the audit chain, invariants   |
| `/technology`   | The layer stack, face models, services, scale, deployment                            |
| `/film`         | The film: teaser, opening with sound, twelve chapters, how it was made               |
| `/contact`      | Telegram and WhatsApp, the message composer, the author                              |

## Getting started

Requires Node.js 22.12+ (`.nvmrc` pins 24).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/
```

## Where to change things

| What                              | File                                       |
| --------------------------------- | ------------------------------------------ |
| Navigation, author, status line   | `src/data/site.ts`                         |
| Telegram and WhatsApp             | `src/data/contact.ts`                      |
| Figures and their sources         | `src/data/facts.ts`                        |
| The film, chapters, YouTube id    | `src/data/film.ts`                         |
| Colours, fonts, shared components | `src/styles/global.css`                    |
| The terminal app animation        | `src/components/visuals/Terminal.astro`    |
| Its timeline                      | `src/scripts/features/terminal.ts`         |

### Connecting Telegram and WhatsApp

In `src/data/contact.ts` fill in `TELEGRAM.username` (without `@`) and `WHATSAPP.phone`
(international format, digits only), and switch each `mode` from `"stub"` to `"live"`. A live
channel without a valid handle falls back to the stub, so a half-finished setup never shows a
broken link.

### Publishing the film

Set `FILM.youtubeId` in `src/data/film.ts`: the film page then plays the full film, and every
chapter opens at its own time.

## Assets

- Emblem, favicons: the Celeste emblem set (`design/assets/brand/celeste` in celeste-pos).
- Fonts: Inter and Inter Display (from celeste-pos `design/fonts`, SIL OFL 1.1) subset to WOFF2;
  Manrope for the terminal screens; JetBrains Mono for labels.
- Film stills and clips: from the Celeste film v2 (`public/media/`, `src/assets/film/`).
- No real faces anywhere: the face on the site is the app's mesh head.

## Licence

Proprietary. All rights reserved.
