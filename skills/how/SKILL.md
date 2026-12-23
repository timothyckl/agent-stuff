---
name: how
description: Explains how code works, including architecture, runtime flow, ownership, placement, and layering. Use /why for rationale.
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Call one `subagent` to explore and explain in one pass. Give it `read` and only the read-only search tools it needs. Tell it to track its work with `todo`. Give it the user's question, any relevant context, and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

Keep the explanation within one subagent reply.

## 2. Present

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
