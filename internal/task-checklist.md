# Task: a workspace for every AI assistant (owner, 2026-12-18)

The owner, 2026-12-18: set the repository up so that any AI assistant can work on it, by analogy
with celeste-pos (`CLAUDE.md`, `GEMINI.md`, `.claude/`, `.codex/` and the rest), but for the
current job: the showcase site of Celeste. No change to the site itself in this task.

Acceptance criteria:

- one source of truth for the rules (`internal/ai/`), assembled into `AGENTS.md` by
  `npm run sync-agents`; `CLAUDE.md` imports the modules; `GEMINI.md` and Copilot point to
  `AGENTS.md`;
- subagents and skills for the site's tasks in `.claude/`, mirrored into `.codex/` by the sync;
- the owner's decisions and the state of the work written down (`internal/docs/`), so a fresh
  session of any model can start from files;
- a browser check any assistant can run at the widths that broke the first version;
- `npm run sync-agents -- --check` and `npm run build` pass.

`+` done, `-` not done / partially done.

## Preparation

- [ ] Study the setup of celeste-pos and the old site's setup (commit 38b7d85)
- [ ] Checklist committed before the rest of the change

## Implementation

- [ ] Rule modules: universal (from celeste-pos) and project modules for the site
- [ ] `internal/xtask/`: `sync-agents`, `doctor`, `shots`; npm scripts
- [ ] Entry points: `CLAUDE.md`, generated `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`
- [ ] `.claude/`: settings, subagents, skills, README
- [ ] `.codex/`: config, README, generated mirrors
- [ ] `internal/docs/`: roadmap and owner decisions (Russian)
- [ ] `.gitignore`, `.gitattributes`, `.prettierignore`, `README.md`

## Verification

- [ ] `npm run sync-agents -- --check` green; `AGENTS.md` within the 30 KiB budget
- [ ] `npm run doctor` and `npm run shots` run on this machine
- [ ] `npm run build` and `npm run check` green (the site itself unchanged)

## Completion

- [ ] Checklist filled
- [ ] Report to the owner in Russian
