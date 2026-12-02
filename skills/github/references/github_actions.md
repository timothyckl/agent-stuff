# GitHub Actions

1. Use `gh pr checks <pr>` for pull-request checks. Add `--watch` only if asked to wait. Report any failed checks and stop unless asked to diagnose them. For runs outside a PR, use `gh run list --limit 5` to find the relevant run.
2. Use `gh run view <run-id>` to inspect status and failed jobs. Stop here for status-only requests. When diagnosing a PR check, follow its details link to find the run ID. Add `--log-failed` to read the failed-step logs.
3. Distinguish the primary failure from downstream cancellations or skipped work.
4. Summarize the failure, likely cause, and supporting log evidence concisely.
5. Preserve existing repository workflow names and conventions when suggesting changes.
6. Do not rerun or cancel workflows unless explicitly requested.
