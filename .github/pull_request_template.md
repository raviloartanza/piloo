Closes #

## Summary

<!-- What changed and why, in a few sentences. Name every new dependency and why it is needed. -->

## How to check

<!-- The steps to see the result working on the preview. The Tech Lead deploys the preview once the review passes. -->

## Quality gate evidence

<!-- One row per check: the command that ran and its result. Leave a row that does not apply, with the reason as its result. -->

| Check | Command | Result |
| --- | --- | --- |
| Tests | `npm test` |  |
| Lint | `npm run lint` |  |
| Typecheck | `npm run typecheck` |  |
| Build | `npm run build` |  |
| Dependency audit | `npm audit --audit-level=high` |  |
| CI checks | `gh pr checks` |  |
| Interface audit | Impeccable `audit` |  |
