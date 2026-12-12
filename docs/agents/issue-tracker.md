# Issue tracker: GitHub

Tickets for this repository live as GitHub issues. Use the `gh` CLI for all operations; run it inside the clone so it infers the repository.

Ticket titles, labels, branches, and who moves a ticket between statuses follow **Conventions** and **Ticket lifecycle** in the workspace `CLAUDE.md`; milestones follow **Releases**. Apply them whenever a skill says "publish to the issue tracker".

## Operations

- **Create an issue**: `gh issue create --title "..." --body "..." --label "..." --milestone "..."`. Use a heredoc for multi-line bodies. The body follows `.github/ISSUE_TEMPLATE/ticket.md`.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments,milestone`.
- **List issues**: `gh issue list --state open --json number,title,labels,milestone` with `--label` and `--milestone` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Milestones**: list with `gh api repos/<owner>/<repo>/milestones --jq '.[] | {number, title, open_issues}'`; create with `gh api repos/<owner>/<repo>/milestones -f title=v1.1.0`; move a ticket with `gh issue edit <number> --milestone v1.1.0`.
- **Vulnerability alerts**: `gh api "repos/<owner>/<repo>/dependabot/alerts?state=open&severity=high,critical" --jq '.[] | {number, package: .dependency.package.name, severity: .security_advisory.severity, summary: .security_advisory.summary}'`.
- **Blocking**: GitHub's native issue dependencies. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric database id (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`), not its `#number`. A ticket is unblocked when every blocker is closed.

GitHub shares one number space across issues and pull requests, so a bare `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above, comments included.
