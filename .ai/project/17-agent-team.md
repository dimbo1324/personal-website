# Agent Team: Lead, Subagents, Integration Branch, Publishing

<!-- tier: extended -->

> **Essence.** The lead (Opus 5.5 / High) works on a `main-*` integration branch it alone administers, may start up to two Sonnet 5.5 / Medium subagents on their own work branches, and merges into `main` and pushes without extra ceremony once the gate is green; this module overrides the publish restrictions of `01-workflow.md`.

Owner instruction, 2026-11-30, adapted from the FacePay POS repository's agent modes. It
decides how work is split between assistants and how finished work is published; every
other module still applies.

## Roles, models and effort

| Role                                        | Model      | Effort |
| ------------------------------------------- | ---------- | ------ |
| Lead assistant (the one the owner talks to) | Opus 5.5   | High   |
| Every subagent the lead starts              | Sonnet 5.5 | Medium |

- A lead that is not on Opus 5.5 / High switches the session (the desktop app's model and
  effort controls, or `/model` and `/effort` in the CLI); if it cannot, it says so to the
  owner. Assistants never edit their own permission settings to do this.
- The project subagents in `.claude/agents/` declare `model: sonnet` and `effort: medium`. A
  subagent started any other way gets the model and effort named explicitly (Claude Code: the
  agent tool's `model: sonnet`, `effort: medium`), never a default.
- An assistant that cannot run these models (Codex, Gemini and others) uses its strongest
  model at high effort as the lead and its mid-tier model at medium effort for subagents, and
  names them in the report.

## Subagents

- The lead may start **at most two** subagents per task, more only on the owner's word.
- Subagents are a tool, not a ritual: work that does not split into independent pieces is
  done by the lead alone. A subagent with nothing to do is not started.
- Each subagent gets one independent piece with clear acceptance criteria. Two subagents
  never get the same files; dependent pieces run in order.
- A subagent's report is a claim, not a proof: the lead reads the diff and runs the checks
  before merging it.

## Branches

1. At the start of every task the lead updates `main` and creates the **integration branch**
   from it. Its name contains `main`: `main-dev`, then `main-2`, `main-3` … when an older one
   still exists. This is the one exception to the `type/description` format.
2. The task checklist is committed on the integration branch before the main work starts.
3. Each subagent works on its own branch from the integration branch (`feat/…`, `fix/…`), in
   its own git worktree (Claude Code: `isolation: "worktree"`). Subagents never merge, push or
   touch `main`.
4. The lead alone administers the integration branch: it reviews each subagent's work and
   merges it in (fast-forward when possible, a normal merge otherwise).

## Publishing — no extra ceremony

This section overrides the publish restrictions in `01-workflow.md` (owner decision).

- Pushing the integration branch or a work branch to `origin` is always allowed.
- When the task is finished and the full `npm run gate` is green, the lead merges the
  integration branch into `main` (fast-forward when possible) and pushes `origin/main`
  without asking again — unless the owner said to hold. A red gate still blocks the merge.
- After the merge the integration branch and every merged work branch are deleted, locally
  and on `origin`.
- Still forbidden: force-pushing `main`, rewriting published history, skipping hooks.
