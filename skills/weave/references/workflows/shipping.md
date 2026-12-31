### Shipping

**You own what lands. Verify each PR independently, land only the verified run from the root, and leave the stack unchanged while it lands.**

Invoking Shipping explicitly authorizes merging the verified run and performing the ordinary PR updates and pushes required to land it. Force-pushes require separate explicit authorization.

1. **Verify each PR independently before it lands.** Use [github](../../../github/SKILL.md). One fresh verifier subagent per PR runs the change as a user would, comparing base against head with the project-local verification skill, [ui](../../../ui/SKILL.md), [cli](../../../cli/SKILL.md), or an appropriate verification harness.

   Each verifier returns `PASS`, `PASS+NOTES`, or `FAIL`, with the base and head SHAs and supporting evidence. Only a verdict from a subagent that did not write the code counts. Notes must be non-blocking for `PASS+NOTES`. Review the evidence and post the verdict on the PR. Green CI and an approving bot review are not independent verification.

2. **Land only the contiguous verified run rooted at the bottom.** Walk up from the lowest unmerged PR and stop at the first one without `PASS` or `PASS+NOTES`. The PRs below it form the run, and the top one is the ceiling.

   A verified PR above an unverified one waits because it cannot land without the code below it. A PR that neither holds nor needs that code can move onto trunk and land independently, but requires a fresh verdict first.

3. **Recheck that the verdicts still describe the code.** A verdict covers a patch, not merely a commit SHA. Compare the `git patch-id --stable` of the verified base-to-head diff with the current base-to-head diff before trusting an older verdict. Re-verify when changes to the base invalidate the original verification conditions.

   When the patches differ only in tests, documentation, or lint configuration, the verdict stands only if the verified artifact is unchanged apart from reproducible build noise. Report each kind of noise and its affected files. The changed files still require fresh checks and review. If artifact equivalence cannot be established, re-verify.

4. **Land bottom-up, one PR at a time.** Always merge the lowest unmerged PR in the verified run. Follow [GitHub Pull Requests](../../../github/references/github_pull_requests.md). Confirm that its verdict covers the current patch, its required checks pass, and its base is trunk.

   Enable auto-merge only for a verified head whose branch will remain unchanged while it lands.

   After a merge lands, move the next dependent PR's patch onto the merge result and retarget its base to trunk. Follow [Git push](../../../git/references/push.md). Obtain explicit authorization for all affected branches requiring force-pushes before landing the stack.

   Apply step 3 to determine whether the verdict survives. Merge only once its required checks pass and its verdict remains valid.

5. **Leave the stack alone while it lands.** Step 4's movement of the next PR is the only permitted change to a branch or base. Monitor the run using the queued stack procedure in [Watch PR](../../../github/references/watch-pr.md).

   A base moving to trunk when its parent merges is expected. If a merge stalls, establish the cause before changing anything. Stop on an unexpected patch change or a blocker requiring work outside the verified run.

6. **Stop at the ceiling.** Stop any loop started for the run. Extending the run requires new verdicts and another pass through step 1.

**Reply:** the verified run and its ceiling, each PR's verdict and who produced it, what landed and how it was confirmed, and what the next gap requires.
