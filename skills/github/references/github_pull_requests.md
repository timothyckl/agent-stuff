# GitHub Pull Requests

1. Confirm the repository, base branch, and head branch. Use `gh pr list` to find relevant PRs and `gh pr view <pr>` to inspect them.
2. Inspect the full branch diff, commits, and repository pull-request template before drafting. Use `gh pr diff <pr>` for an existing PR.
3. Format the title as `<type>[optional scope]: <description>` using Conventional Commits.
4. Limit the title to 70 characters.
5. In the body, summarize what changed and why.
6. Do not invent issue links, test results, or other metadata.
7. Use `gh pr create` to open a PR, `gh pr edit <pr>` to update fields, and `gh pr comment <pr>` to post a comment. Change only authorized fields.
8. Use `gh pr close <pr>` or `gh pr merge <pr>` only when explicitly requested. Report the resulting pull-request URL and state.

## Additional operations

- Inline review threads: [Review Threads](review-threads.md).
- PR status and monitoring: [Watch PR](watch-pr.md).

## Merging

Follow the repository's merge conventions and protection rules.

Use `--match-head-commit` when merging a verified head. Never bypass required checks or approvals.

Read the PR back after merging. A queued merge or enabled auto-merge is not a completed merge. Confirm the merged state and intended base before reporting success.
