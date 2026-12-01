# Rule Changelog

Newest first. Each entry: date (UTC), what changed, why, who decided.

## 2026-12-01

- Added `project/17-agent-team.md` (extended tier): the lead assistant runs on Opus 5.5 /
  High, may start up to two Sonnet 5.5 / Medium subagents on their own work branches, and
  administers a `main-*` integration branch (`main-dev`, `main-2`, …). Publishing has no extra
  ceremony: with a green gate the lead merges into `main`, pushes and deletes the merged
  branches without asking again. `universal/01-workflow.md` now names the standing publish
  permission a project module may grant. Project subagents declare `model: sonnet` and
  `effort: medium`. Why: the owner wants the FacePay POS team setup without its strict commit
  and push rules. Decided by: owner.

## 2026-11-24

- Created the rule system for the Personal Website: universal modules 01–09 (ported from the
  owner's FacePay POS repository, with stack specifics removed) and project modules 10–16
  (project map, commands, engineering rules, progress tracking, logging, web and lead
  security, command reference). Why: the site is built mostly by AI assistants across
  sessions and models (Claude, Gemini, Codex and later others); every one must share one
  rule set. Decided by: owner.
- Stack fixed by the owner: Astro 7, TypeScript, Tailwind CSS v4, Lucide, Cloudflare Pages
  with Pages Functions, Turnstile, Telegram Bot API, WhatsApp Click-to-Chat, Node.js 22+.
- Owner exception for the bootstrap task only: work and publish directly on `main`
  (branch rule in `01-workflow.md` applies from the next task on).
- The task runner is a TypeScript `xtask` (`tools/xtask/`, `npm run xtask -- …`) instead of
  `cargo xtask`; the entry-point rule also covers `functions/api/*.ts` Pages Function entries.
