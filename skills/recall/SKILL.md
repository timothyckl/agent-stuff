---
name: recall
description: Reconstruct recent working context from previous conversations for the current project. Use for “catch me up,” “what was I working on,” or “where did I leave off?”
disable-model-invocation: true
---

# Recall

Reconstruct the user's recent work and return a concise status brief.

## 1. Scope

Determine the topic and time range. Default to the current project and the last 7 days.

Find conversations for this project:
- The current conversation is stored at `$PI_SESSION_FILE`.
- Previous conversations for the same project are sibling `.jsonl` files in the directory containing `$PI_SESSION_FILE`.
- Search those files newest first by modification time.
- Exclude `$PI_SESSION_FILE` and unrelated conversations.

## 2. Investigate

Delegate context-intensive conversation mining to researcher subagents to preserve the main context window. Handle small, targeted investigations directly.

For multiple relevant conversations, partition them into non-overlapping groups and delegate independent investigations in parallel.

Pass each researcher the requested topic, time range, absolute session file paths, relevant context, and extraction requirements:

- The user's goal.
- Decisions made and their rationale.
- Completed work.
- Unresolved problems.
- Branches, PRs, tickets, and files mentioned.

Request concise, evidence-backed findings with session references rather than raw transcripts. Distinguish historical claims from established current state.

## 3. Consolidate

Consolidate findings chronologically, reconcile conflicting accounts, and remove duplicates.

Verify the current state with `git` and `gh` when relevant. Delegate context-intensive verification to a reviewer if necessary.

Stop once there is enough context to explain where the work stands.

## Output

- **Summary:** Up to 5 bullets describing the work and current state.
- **Open threads:** Work that remains unfinished.
- **Next step:** The single most useful action to take next.

Cite session IDs, PRs, and tickets when available.
