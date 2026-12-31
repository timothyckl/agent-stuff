# Git push

1. Push only when explicitly authorized by the user or active workflow.
2. Check the local branch, the remote's push URL, the destination branch, and the commits to be pushed. Ask if the destination is unclear.
3. Push only the intended branch. Set its upstream on the first push if the destination should be used for future pulls and pushes.
4. If the push is rejected, report why. Do not merge, rebase, or force-push to get it through without explicit approval.
5. If explicitly authorized by the user to force-push, use `--force-with-lease` with the verified remote commit as the expected value. Never use `--force`. Authorization must identify the affected branches.
6. Report the remote and branch, and whether the push updated the branch, was already up to date, or failed.
