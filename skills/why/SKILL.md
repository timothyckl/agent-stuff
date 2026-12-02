---
name: why
description: "Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Returns a cited read on decisions and tradeoffs. Use how for runtime behavior."
disable-model-invocation: true
---

# Why

Trace the reasoning behind the target. Start with the commits, PR discussions, issues, and design documents that introduced it and each later change. If the trail is thin or absent, infer the constraints and tradeoffs from the code, tests, configuration, and surrounding architecture. Cite direct evidence, mark inferences as inferences, and say what cannot be established. Do not mistake current behavior for original intent.

## Delegation

Delegate context-intensive investigations to a researcher subagent when doing so would preserve the main context window. For independent lines of inquiry, optionally spawn multiple researchers in parallel.

Pass the investigation target, relevant context, and the investigative requirements above. Request synthesized findings with precise source references rather than raw material. Consolidate the findings into a coherent account of the decision and its rationale.

Handle small, targeted investigations directly.
