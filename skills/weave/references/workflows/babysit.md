### Babysit

**You own the merge frontier. Declare a mode, clear one PR at a time, and stop where the human's decision begins.**

- Declare the mode in your first line, before any status check. Modes: `drive` loops to merge-ready, `threads-only` addresses only review threads, and `check` performs one read-only status pass and report.
- Use [Watch PR](../../../github/references/watch-pr.md) for status and monitoring. In `check` mode, report the status and stop. In `drive` mode, use its watcher mechanism until the PR is merge-ready or blocked.
- Never rebase, retarget, or force-push. Report a conflict or stale base requiring a rebase, name the affected branch, and stop.
- Order: conflicts, threads, CI. Do not proceed to CI while a conflict remains. When reporting a required rebase, identify any affected callers or dependencies introduced since the branch diverged.
- In `drive` and `threads-only` modes, evaluate review findings using [Review Triage](../review-triage.md). Reply to and resolve threads using [Review Threads](../../../github/references/review-threads.md). Push corrections before replying so the reply can cite the commit. In `threads-only` mode, stop after addressing review threads.
- In `drive` mode, diagnose CI failures using [GitHub Actions](../../../github/references/github_actions.md). A demonstrably flaky check earns one retry. Only failures attributable to the diff get a corrective commit.
- Invoking `drive` or `threads-only` authorizes ordinary pushes and review replies within that mode's scope. Only `drive` authorizes CI retries.
- Owner approval is a wait. Stop when the selected mode's work is complete or genuinely blocked. Stop any loop started for the run. Babysitting never authorizes merging.

**Reply:** mode, PR status, findings fixed or dismissed, CI status, and remaining blockers.
