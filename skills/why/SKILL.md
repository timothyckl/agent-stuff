---
name: why
description: "Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Returns a cited read on decisions and tradeoffs. Use how for runtime behavior."
disable-model-invocation: true
---

# Why

Trace the reasoning behind the target. Start with the commits, PR discussions, issues, and design documents that introduced it and each later change. If the trail is thin or absent, infer the constraints and tradeoffs from the code, tests, configuration, and surrounding architecture. Cite direct evidence, mark inferences as inferences, and say what cannot be established. Do not mistake current behavior for original intent.

## Delegation

Handle small investigations directly. For context-intensive work, delegate independent questions about the decision to separate subagents when useful.

Give each subagent a specific question, the target and its history, and the sources it should check. Grant only the tools needed to read those sources and tell it to track its work with `todo`. Ask for the strongest cited evidence, what it supports, and what remains unknown. Separate what the authors said from what the subagent infers.

Consolidate the findings into one account. Use code to support an inference when the record is thin, not as proof of the original motivation.
