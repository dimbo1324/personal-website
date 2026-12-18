# Celeste site: notes for Claude Code

The showcase site of Celeste (face payment for Android POS), the owner's portfolio project.
The product's code lives in `C:\Users\dimbo1324\Desktop\sources\from git\celeste-pos`; the film's
working folder is `D:\Celeste-Video` (a USB drive, not always connected).

- Reports to the owner are in Russian. Site copy is in English.
- Same stack as before this repository was repurposed: Astro 7 static, strict TypeScript,
  Tailwind CSS v4, Lucide. No backend.
- **Objectivity.** Show only what exists in the Celeste code and has been checked. Payments go
  through a bank simulator; the project is in trial operation; no accuracy figures, no liveness
  certification, no "works in a bank". Every figure keeps its source and date in
  `src/data/facts.ts`. No StreamPay or FacePay branding; no 3D capybara (owner's decision).
- Telegram and WhatsApp stay stubs until the owner fills `src/data/contact.ts`.
- For now: no tests, CI or quality gates (owner, 2026-12-18). Work on `main`, small commits.
- Check a change in a real browser at phone (360 px) and wide (1440 px) widths.
