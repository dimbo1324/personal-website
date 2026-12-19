# Celeste site: notes for Claude Code

The showcase site of Celeste (face payment for Android POS), the owner's portfolio project, built to
the owner's "smile line" mockup: a flat line means no, a curved line means yes. The product's code
lives in `C:\Users\dimbo1324\Desktop\sources\from git\celeste-pos`.

- Reports to the owner are in Russian. Code, names, comments and commit messages are in English.
- Site copy is in nine languages, all enabled: en-US at `/`, then es-419, pt-BR, fr, de, ru, zh-Hans,
  ja and ar under their prefixes. All text lives in `src/i18n/dict/<code>.ts`; components hold no
  strings. Languages are listed in `src/i18n/locales.ts`; an enabled language with gaps fails the
  build and names the missing strings. Arabic is right to left (`dir`), with LTR islands for
  anything marked `translate="no"`. Every language reads as if a native speaker wrote it: no em
  dashes, no word-for-word calques.
- Stack: Astro 7 static, strict TypeScript, Tailwind CSS v4, Lucide, plain TypeScript for motion.
  No backend, no UI framework. Fonts are self-hosted (Geologica, JetBrains Mono).
- **Objectivity.** Show only what exists in the Celeste code and has been checked. Payments go
  through a bank simulator; no accuracy figures, no certification, no "works in a bank".
  About how long snapshots are kept the site says nothing at all (the owner's decision): never claim
  that they are not. Every figure keeps its source and date in `src/data/facts.ts`. Never the owner's phone number. No StreamPay or FacePay branding.
- One file per switch: domain `src/config/site.ts` (none yet: noindex, no canonical, hreflang or
  sitemap), form `src/config/form.ts` (stub until the owner gives an endpoint), video
  `src/config/video.ts` (the channel's newest upload, through its uploads playlist), chats
  `src/data/contact.ts` (Telegram and WhatsApp stubs, the CV hidden until `CV_URL`).
- Social images have no text in them: `node tools/og.mjs` draws them.
- No folders or files for AI assistants in the repository besides this one (`internal`, `.codex` and so on).
- The smile sign is a bare line that bends and gets two dots (the curve of the menu), never an emoji face.
- Check motion on a real mid-range phone: continuous blur, wide shadows and off-screen animation cost
  frames there, so `(hover: none)` gets lighter versions.
- Tests: `npm test` (Vitest, the logic: i18n, dictionaries, data, rules in `src/lib`; keep coverage
  at 100% with `npm run test:coverage`) and `npm run test:e2e` (Playwright in the installed Chrome,
  the built site on a computer and a phone). Logic that needs no DOM goes to `src/lib` with a unit
  test; scripts in `src/scripts` only wire it to the page. No CI yet. Work on a branch, small
  commits; never push or merge without the owner's word.
- Check a change in a real browser at 320, 390, 1440 and 2560 px, both themes, every language
  (Arabic right to left).
