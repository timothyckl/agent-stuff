# GitHub Pull Requests

1. Confirm the repository, base branch, and head branch. Use `gh pr list` to find relevant PRs and `gh pr view <pr>` to inspect them.
2. Inspect the full branch diff, commits, and repository pull-request template before drafting. Use `gh pr diff <pr>` for an existing PR.
3. Format the title as `<type>[optional scope]: <description>` using Conventional Commits.
4. Limit the title to 70 characters.
5. In the body, summarize what changed and why.
6. Do not invent issue links, test results, or other metadata.
7. Use `gh pr create` to open a PR, `gh pr edit <pr>` to update fields, and `gh pr comment <pr>` to post a comment. Change only requested fields.
8. Use `gh pr close <pr>` or `gh pr merge <pr>` only when explicitly requested. Report the resulting pull-request URL and state.
