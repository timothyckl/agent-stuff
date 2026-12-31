---
name: blast-radius
description: "Find what a change could break elsewhere before it ships, beyond the diff, and prove the facts its safety depends on by running real code. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust."
disable-model-invocation: true
---

# Blast radius

Find what a change breaks elsewhere, before it ships. Use for "blast radius of X", "what could this break", or reviewing a small diff you don't trust yet.

Companion to [how](../how/SKILL.md) and [why](../why/SKILL.md). How tells you what the code does. Why tells you why it's shaped that way. Blast radius tells you what it could break elsewhere.

Listing callers is insufficient. Find the breakage a symbol search won't reveal.

## Require evidence

A convincing writeup is not evidence. Find the one or two facts the change's safety depends on and prove them by running code.

### Levels of confidence

For each fact the change's safety depends on, reach the strongest practical level of evidence and report where you stopped.

1. Assertion without supporting evidence.
2. Source evidence. A real `file:line`, or the dependency's own source.
3. Reasoned evidence. Trace the failure path and show why it cannot occur.
4. Executable evidence. A script or test that runs the real code and fails if the assertion is wrong.
5. Runtime evidence. Reproduce the behavior in the running application.

Step 4 is usually a small script or test that exercises the same code or dependency the application uses.

## Steps

1. Read the change. The diff, the symbols it adds, changes, and deletes, and what it now does differently, including the part the diff doesn't spell out. Inspect the PR and its commits when applicable.
2. Find the one fact it's safe because of. Most changes that look risky are safe because of a single fact, like "this call only drops already-dead cache entries and does nothing else". Find that fact. If it holds, most risky cases are cleared at once. Spend your time here, not on a long list of speculative risks.
3. Look where symbol searches stop. Read the source of the dependency you call, and check its resolved version and any local patches. Work out when things run: execution order, concurrency, lifecycle, and teardown. Follow what a symbol search misses: the JSON an API returns, a database column, a wire format, another language reading the same bytes, a feature flag, or code several calls downstream.
4. Be honest about each risk. Assess its likelihood and impact. Keep the risks you confirmed. List the ones you checked and cleared separately. Cite a real `file:line`. A search that finds nothing is still an answer. Never invent a caller or an API.
5. Prove the safety fact. Write a script or test that runs the real code, run it, and report the result.
6. For a large or wide-reaching change, use [arena](../arena/SKILL.md). Have independent candidates investigate the same change and consolidate their findings. Different models may identify different risks.

## What to hand back

- **What it does.** What changed, including the part that isn't obvious.
- **The one fact it's safe because of.** State it, identify the level of evidence reached, and show the proof. If you couldn't prove it, mark it unproven.
- **Risks.** Each names how it breaks, the `file:line`, its likelihood and impact, and how to check. Include the evidence for the ones that matter.
- **Cleared.** What you checked and why it's fine.
- **Before you merge.** The cheapest test or reproduction that catches the real bug, including any script you wrote.

Use [unslop](../unslop/SKILL.md) on the report, cite real code, and remove private information before sharing publicly.

**Reply:** the report above, with the safety fact either proven or marked unproven.
