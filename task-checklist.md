# Task: Owner review fixes and a project-wide bug sweep

Owner instructions (2026-12-01): fix the overlapping reel labels, remove the Astro dev
toolbar, make the wheel and scroll keys walk through every deck slide (01 → 02 → 03 → 04),
then sweep the whole project for defects. The owner asked for the work uncommitted until
reviewed, so this checklist is committed together with the work after the review.
`+` done, `-` not done.

## Owner's review items

- [+] "Keep hovering · theater in 5" centred in the reel, clear of the concept badge
- [+] Concept badge moved below the reel's progress segments
- [+] Astro dev toolbar disabled (`devToolbar.enabled: false`)
- [+] Vertical reading path through decks: stop at a slide's end, then turn to the next
  slide's start; upwards to the previous slide's end; wheel and scroll keys
- [+] Language switch no longer mangled by browser translators (`translate="no"`)

## Project sweep

- [+] Static audit of the built page: duplicate ids, aria and anchor targets, i18n keys in
  EN / ES / RU, asset files, `alt`, button names, `noopener` — clean
- [+] Words glued together by HTML compression ("CaseStudies.") — `compressHTML: false`
- [+] Double scroll offset under the header for deck targets — one line for links and decks
- [+] Theme toggle double click during a view transition landed on the wrong theme
- [+] Theater close could leave the page inert when its animation never settles
- [+] 1px horizontal overflow on phones from `1fr` grid tracks — `minmax(0, 1fr)`
- [+] Layout audit at 375 / 768 / 1024 / 1440 px, three languages, every deck slide — clean
- [+] Real-input checks in headless Edge: theme, copy, theater, lightbox, map, ACS widget,
  menus, empty form submit — no console errors
- [-] Colour contrast was not measured against WCAG

## Verification and completion

- [+] Tests for the scroll chain, the theme race, the theater guard and the Astro config
- [+] `npm run gate` green
- [+] Invariants, overview and open questions updated
- [+] Owner's `.claude/settings.json` permissions committed at the owner's request
- [+] Merged into `main` and pushed
