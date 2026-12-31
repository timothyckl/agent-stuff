# Watch PR

Monitor pull requests without modifying them. The calling workflow owns corrective actions and merge decisions.

## Inspect

Identify the repository and PR explicitly.

```sh
gh pr view "$pr" -R "$repo" --json \
  number,state,isDraft,mergeable,mergeStateStatus,reviewDecision,baseRefName,baseRefOid,headRefName,headRefOid,mergedAt

gh pr checks "$pr" -R "$repo" \
  --json name,workflow,state,bucket,link
```

Read unresolved review threads using the `list` operation in [Review Threads](review-threads.md).

Use `gh pr checks --required` to distinguish required checks. A failed query is not evidence that no checks or blockers exist.

## Classify

Evaluate blockers in this order:

1. Merge conflicts or a stale base requiring an update.
2. Unresolved review threads, including outdated threads. Clear this blocker only after successfully reading all pages and finding no unresolved threads.
3. Failed CI checks.
4. Merge gates, including required approvals, requested changes, and draft status.
5. Pending CI checks.

Return one of:

- `BLOCKED`: A confirmed blocker requires action, even if another query fails or is inconclusive.
- `WAITING`: An outstanding event must occur.
- `READY`: The PR satisfies its merge requirements.
- `MERGED`: GitHub confirms the PR merged into its intended base.
- `COMPLETE`: Every PR in the captured shipping run has merged into trunk.
- `UNKNOWN`: No blocker is confirmed and the available evidence cannot establish another status.

Include the PR number, head SHA, base SHA, and supporting evidence. Report missing evidence separately from the status. Never treat unknown mergeability or missing information as readiness.

## Watch

For a one-off status request, inspect and report without starting a loop.

For ongoing monitoring, use the wake mechanism from [Autonomous run](../../weave/references/workflows/autonomous-run.md), not its work or stop rules.

Give the watcher subagent the repository, PR numbers, expected heads and bases, current status, relevant events to watch for, and required evidence.

Use bounded polling through `gh`. When only CI completion matters, use `gh pr checks --watch`.

Return when a relevant state changes or monitoring fails. The watcher never modifies branches, review threads, checks, or PRs.

Re-read the current state before acting on a watcher result.

## Queued stack

Capture the PR numbers in bottom-to-top order and keep the list fixed.

Monitor the lowest unmerged PR and periodically inspect the remaining stack for unexpected changes.

Advance only after GitHub confirms the current PR merged into trunk.

Report unexpected head or base changes, failed checks, or PRs closed without merging. Account for branch and base changes explicitly authorized by the shipping workflow.

Return `COMPLETE` only when every PR in the captured run has merged into trunk.
