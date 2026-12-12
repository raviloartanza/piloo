# Piloo

This repository is one project of the Piloo workspace. The workflow, ticket lifecycle, quality gate, and file ownership are defined in the workspace `CLAUDE.md` two folders up and apply here unchanged. This file holds only what is specific to this codebase.

The project documents: [README.md](README.md), [docs/PRD.md](docs/PRD.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [DESIGN.md](DESIGN.md), [docs/SECURITY.md](docs/SECURITY.md), [GLOSSARY.md](GLOSSARY.md).

## Commands

The workspace standard (`STACK.md`, Project conventions). The Tech Lead changes a row only when this project differs.

| Purpose | Command |
| --- | --- |
| Install | `npm ci` |
| Run locally | `npm run dev` |
| Test | `npm test` |
| End-to-end test | `npm run test:e2e` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Build | `npm run build` |

## Code conventions

Conventions a reader cannot infer from the code or the tooling: naming, module boundaries, error handling, patterns to prefer. Anything a linter enforces stays out. The Tech Lead seeds this before the first ticket; it grows from the Engineers' `DOCS:` lines.

## Agent skills

### Issue tracker

Tickets live in this repository's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

A ticket ready for an agent carries `ready-for-agent`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repository root. See `docs/agents/domain.md`.
