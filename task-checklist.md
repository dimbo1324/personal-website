# Task: Orbital console redesign and the assistant team setup

Owner instruction (2026-11-30): take the console style, palette and navigation mechanics of
the FacePay POS operator console (`web/console`), combine vertical scrolling with horizontal
ring navigation, declutter the page with auto-hiding chrome, merge the indigo/navy palette
with the current petrol green (a deep dark theme and a classic bright light theme), port the
assistant team setup (Opus 5.5 High lead with up to two Sonnet 5.5 Medium subagents, a
`main-*` integration branch administered by the lead) without the strict publish ceremony;
finish with a merge into `main`, a push and the removal of every work branch.
`+` done, `-` not done.

## Preparation

- [+] Orientation ritual; reference console studied (palette, orbital ring, chrome folds)
- [+] Integration branch `main-dev` from up-to-date `main`; this checklist committed first

## Assistant team rules

- [+] Project module for agent modes: Opus 5.5 / High lead, up to two Sonnet 5.5 / Medium
  subagents, `main-*` integration branch, easy merge and push (owner decision)
- [+] Project subagents default to Sonnet / medium
- [-] Project settings defaulting the lead to Opus: not done — an assistant may not edit its own
  permission settings; the owner can set `"model": "opus"` in `.claude/settings.json`
- [+] Changelog, decisions log, `npm run sync-agents`

## Palette and themes

- [+] Dark "Indigo Petrol": near-black indigo base, navy raised layers, petrol-green accent,
  sky-blue secondary; light "Daylight": classic bright surfaces, navy text
- [+] Theme-colour meta, hero scrim and hover-laser colours follow the new palette
- [+] Console atmosphere: masked micro-grid backdrop

## Navigation and decluttering

- [+] Orbital decks: sections grouped into horizontal rings inside the vertical page
  (wings, compass, tabs, arrow keys, horizontal wheel and touch swipe, wrap-around)
- [+] Section map overlay (`M`), deep links and nav links activate the right slide
- [+] Auto-hiding chrome: header and bottom dock fold away while reading, return near the
  screen edges, on scroll-up and on focus; pin toggle persisted
- [+] Less clutter: duplicate header widget pill and standalone scroll-top button folded into
  the dock; secondary hero controls appear on hover
- [+] EN / ES / RU strings for every new control

## Verification and completion

- [+] Unit tests for the ring maths, the chrome visibility rules, the deck controller and the
  updated scroll spy
- [+] `npm run gate` green (all 8 stages, 207 tests); built site checked in headless Edge in
  both themes and on mobile. Note: inside `.claude/worktrees/` the Astro build cannot run
  (Vite picks up the parent checkout's tsconfig), so the gate ran in a detached worktree
  outside the repository; the in-app browser pane did not respond
- [+] Architecture overview and roadmap updated
- [+] Merge `main-dev` into `main`, push, delete work branches; Dependabot switched off and its
  pull request closed with its branch (owner's word)
