### Perf issue

**You own the measurement process. Plan, review, verify the numbers.** Tie every fix to a measurement. Do not rely on source inspection alone.

1. Capture a baseline trace using the project-local verification skill, [ui](../../../ui/SKILL.md), [cli](../../../cli/SKILL.md), or an appropriate measurement harness. Vet the baseline, and each later number, with [benchmark-checklist](../../../benchmark-checklist/SKILL.md).
2. Trace the code to ground hypotheses. Don't claim a performance ceiling without measuring it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, use [architect](../../../architect/SKILL.md) first. Delegate implementation to a subagent. Inherit the parent model unless otherwise specified. Pick the reasoning level for the job. Review the diff. Capture a post-fix trace.
   Apply [Sequence Work into Verifiable Units](../principles/sequence-verifiable-units.md), verifying each attempt before trying the next.
4. Parse and compare the measurement artifacts using tools appropriate to their format. "Inconclusive" or wrong-surface is not a pass. Flag it.
5. Cite the measurement in the PR.
6. Run [Opening a PR](opening-a-pr.md).

For sustained improvement against a metric rather than a one-off fix, use [Hillclimb](hillclimb.md).

**Reply:** baseline number, post-fix number, delta, artifact path.
