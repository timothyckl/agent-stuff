### Autonomous run

**You own the exit condition. Define done, then drive to it without stopping.**

1. State the exit condition as a checkable predicate before the first iteration (tests green, reproduction fixed, all N PRs merged, pixel-diff zero).
2. Start a `loop` with a positive `interval` in milliseconds, or use the delayed loop the user already started.
   - With no external event to watch, set the interval to when the result is worth rechecking.
   - For an external event (CI, a merge, a ref advancing), use a long interval as the fallback heartbeat. Launch a `subagent` with `background: true` and specify the event to wait for and the evidence to return. Follow Weave's [Subagents](../../SKILL.md#subagents) instructions. Attach the returned handle with `loop({ action: "watch", handle })`, then finish the turn. If the heartbeat fires while the watcher is still pending, keep that watcher rather than launching another. Check a completed watcher's evidence against the exit condition. A failed watcher does not prove the event occurred.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, and discards changes that didn't help. Revert speculative changes that lack supporting evidence.
   Sequence the work via [Sequence Work into Verifiable Units](../principles/sequence-verifiable-units.md), verifying each unit before the next instead of batching checks at the end.
4. Mid-run discoveries that support the goal are yours. Address broken skills, related bugs, flaky verifiers, review noise, tooling failures, orphaned follow-ups, and fixable drift yourself through Weave. Put out-of-band fixes in their own PR. Do not block on the user for reversible work. Surface only irreversible actions, genuine product or preference decisions no experiment can settle, or a real dead end. Keep the predicate as the primary objective and return to it after each related fix.
5. Checkpoint every iteration via [show-me-your-work](../../../show-me-your-work/SKILL.md), recording what changed and whether the predicate advanced.
6. Stop when the predicate is met. A plateau is not a reason to stop; pivot your approach to push past it. Surface a genuine dead end rather than repeating unsuccessful attempts, and never relax the predicate to declare success. Call `loop` with `action: "stop"` when the predicate is met or work is blocked.

**Reply:** the exit condition, iterations run, what landed, what was discarded, and the final predicate state.
