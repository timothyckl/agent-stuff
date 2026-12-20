---
description: Draft a concise implementation plan without making changes
---

Draft an implementation plan for the task below. If no task is given, use the current conversation.

$ARGUMENTS

Inspect relevant files before proposing changes when a codebase exists. Do not modify files or implement the plan. If a missing detail prevents a concrete plan, ask a focused question before drafting.

Use this structure:

```markdown
# Plan: <change>

## Context
<Why the change is needed, what it should achieve, and any scope boundaries.>

## Approach
<What you’ll do and why. Note any existing code to reuse.>

## Implementation
1. <What changes and where. Name the file or component when known.>
2. <Next change. Order steps by dependency.>

## Verification
- <Test, command, or manual check> → <expected result>

## Risks and open decisions
Include this section only if something could derail the implementation or a decision still needs to be made before work can proceed. State the risk and its mitigation or rollback, or name the unresolved decision and what it blocks.
```

Always seek user approval before implementing the plan. Do not use `todo` while drafting, revising, or awaiting approval. Once the user approves and implementation begins, start a `todo` checklist based on the approved plan and update it as work progresses.
