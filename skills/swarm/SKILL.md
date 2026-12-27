---
name: swarm
description: "Delegate work to multiple subagents and consolidate their results. Use for /skill:swarm, parallel coverage, races, or exploration."
disable-model-invocation: true
---

# Swarm

Open a `todo` list with one entry per phase, using these exact names in order: `Frame`, `Fan out`, `Aggregate`, `Report`.

## Phase A: Frame

1. Define the completion criteria and expected output.
2. Choose how to distribute the work:
   - Coverage: partition the work into independent tasks.
   - Race: assign the same task to multiple subagents.
   - Mixed: combine coverage and racing.
3. When racing, define the selection criteria before spawning:
   - First pass: select the first result that meets the completion criteria.
   - Rank all: rank all valid results.
   - Best-of: select the strongest valid result.
4. Inherit the parent model by omitting `model` from each `subagent` call. Choose an appropriate thinking level for each task.
5. Give each writing subagent a separate output location. When verifying or measuring commits, specify the exact commit SHAs and measurement method.

## Phase B: Fan out

Submit all `subagent` calls in one batch. Local `llama.cpp` calls run sequentially. Other calls can run concurrently, up to the extension's concurrency limit.

Give each subagent a self-contained brief containing the goal, assigned task, scope, verification criteria, and expected output. Grant only the tools required for the task.

When operating under [weave](../weave/SKILL.md), follow its subagent instructions.

Require each subagent to report `PASS`, `ISSUES`, or `BLOCKED` with evidence. Report every verifiable issue, not just the first. Include the commit SHAs and measurement method when applicable.

If a subagent fails, record the dropout and continue with the remaining subagents.

## Phase C: Aggregate

Review all results.

- Reject results that omit required commit SHAs or measurement details. Retry the corresponding task once.
- Record missing or invalid results as gaps. A gap does not count as a pass.
- For coverage, account for every required task.
- For races, apply the selection criteria defined in Phase A.

Consolidate findings without reproducing raw subagent reports.

## Phase D: Report

Return one consolidated report in the current chat containing the results table, verified issues, coverage gaps, dropouts, and race selection outcome where applicable.
