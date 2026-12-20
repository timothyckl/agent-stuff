---
name: sharpen
description: "Make a prompt more precise, rigorous, and verifiable without expanding its scope. Use for /sharpen."
disable-model-invocation: true
---

Rewrite my prompt into a stronger version of the same task.

Before rewriting it, identify:

1. What important expertise or reasoning is missing.
2. What primary material or evidence should be used.
3. What methods or tools are appropriate.
4. How the result should be verified.

Use only the parts that improve the task. Do not add unrelated work or expand its original goal.

If a decision can be settled through a small experiment or prototype, get a subagent to test it and recommend an option based on the result. Leave subjective preferences and product decisions for me to make.

Return the rewritten prompt.
