---
name: how
description: Explains how code works, including architecture, runtime flow, ownership, placement, and layering. Use /why for rationale.
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Create and delegate context-intensive exploration to a researcher subagent if doing so would preserve the main context window. Otherwise, handle small, targeted questions directly.

Pass the user's question, relevant conversation context, and this brief:

> Write an architectural explanation for a senior engineer unfamiliar with this area. Explore the codebase and establish a coherent mental model of its architecture, runtime flow, component responsibilities, ownership, and layering. The reader should understand the system well enough to start working in it confidently. Ground the explanation in source code references. Do not modify files.

## 2. Present

Present the resulting explanation. If delegated, light edits for clarity or context from the conversation are fine. Do not substantially rewrite the researcher's output.
