# Task: the Celeste site to the "smile line" mockup (owner, 2026-12-18)

The owner, 2026-12-18: rebuild the site from the finished mockup (desktop folder "Макет сайта Celeste":
screens, the 2:05 film, Figma boards, the mockup's sources). One idea runs through every page: a flat
line means no, a curved line means yes, a smile. The coin is the button and the sun. The mockup and the
prompt set the direction, not the letter: where something can look better or read clearer, do it and
name it in the report.

Decisions of the owner on the open points (2026-12-18):

- Rust title and the "Any doubt" answers arrive with motion, under 0.5 s; with no JavaScript or with
  reduced motion they are in place at once.
- Video cover: a frame of the clip without lettering.
- The form gets an optional topic: investing, integration, work, other. A short phone-format hint.
- No demo data from the mockup on the site, no example phone numbers.
- Full menu row from 1200 px; below that, a full-screen menu.
- The blue card is darkened a little for contrast, same hue.
- The playing video shrinks to a corner on wide screens only; on a phone it stays in place.
- The first screen stays in "day" for the session; tapping the coin plays it again (night, flat line).
- Comments in the Rust sample are translated; the code stays.
- The domain lives in one place. Without it: noindex, no canonical, no hreflang, no sitemap.
- Chinese and Japanese fonts are not added now; they come with their language as an npm package.

Acceptance criteria:

- Astro 7 static, strict TypeScript, Tailwind CSS v4, Lucide; no framework, no backend.
- Eight languages in one list with an "enabled" flag; en-US at `/`, ru at `/ru/`. Dictionaries are
  checked: a missing string in an enabled language fails the build and is named.
- Light and dark themes from the mockup, the system theme first, no flash.
- Pages `/`, `/how-it-works/`, `/security/`, `/inside/`, `/contact/` and 404, in both languages.
- `npm run build` and `npm run check` pass; no console errors; checked at 320–2560 px, both themes,
  both languages, keyboard, reduced motion, no JavaScript, a slow phone; Lighthouse measured.

`+` done, `-` not done / partially done.

## Preparation

- [+] Study the mockup: screens, film frames, motion board, sources
- [+] Plan to the owner; branch `feat/smile-site`; checklist committed first

## Stage 2: foundation and first show

- [+] Fonts (Geologica, JetBrains Mono, OFL, self-hosted), tokens of both themes, base styles
- [+] Languages: locale list, dictionaries, routing, validation, `Intl` formatting
- [+] Layout: head, theme without flash, SEO switch on the domain, robots
- [+] Header: transparent, floating bar, hidden in the Rust block, language menu, theme toggle
- [+] Full-screen menu below 1200 px
- [+] First screen: pull the line, spring, coin to the sun, day; keyboard; replay on the coin
- [+] Rust block: pinned, camera move driven by scroll, typing, bars, embers
- [+] Page and theme curtains (View Transitions)
- [+] Shots for the owner: desktop and phone, light and dark, en and ru; stop and show

## Stage 3: the rest of the home page

- [+] Look. Smile. Paid.; Any doubt means no.
- [+] 0.3 seconds and the project status
- [+] Latest video (cover, coin track, corner player on wide screens)
- [+] Who I'd like to meet; about me; footer with the sunset

## Stage 4: other pages and transitions

- [+] How it works; Security with the gates; Inside
- [+] Language switch keeps the page and the scroll; headline slides in

## Stage 5: form, player, contact, 404

- [+] Form sheet: fields, smile underlines, errors, states, stub/live config, honeypot
- [+] Contact page, 404, social images, sitemap and robots

## Stage 6: checks and cleanup

- [+] Remove the old pages, components, fonts and media
- [+] Spanish switched on with a partial dictionary: the build names the missing strings; off again
- [ ] Widths 320, 360, 390, 768, 1024, 1440, 1920, 2560; both themes; both languages
- [ ] Keyboard, reduced motion, no JavaScript, slow phone; Lighthouse figures
- [-] `README.md`, `CLAUDE.md` updated (CLAUDE.md done; README still describes the first version)

## Completion

- [ ] Checklist filled
- [ ] Report to the owner in Russian
