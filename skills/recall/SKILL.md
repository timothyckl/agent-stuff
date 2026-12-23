---
name: recall
description: "Reconstruct your recent working context from your own chat history, live state, and the shared record (user reports, prior fixes, incidents), then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work."
disable-model-invocation: true
---

# Recall

**Before you start or resume work, rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop.

Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from your transcripts alone.

In Pi, `$PI_SESSION_FILE` points to the current session JSONL file. Look for prior sessions in the same directory and verify their workspace from the session header if the directory is shared. If the variable is unset and the history location isn't known, continue with the sources you can verify and note the gap.

1. **Classify, then route.** Recall rebuilds working context across recent chats before you act. Resuming one specific chat, turning a habit into a durable skill, and writing a human-readable activity summary are different tasks. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining.
2. **Lock the scope before searching.** Pin the time window, topic if named, and workspace. Default to the last seven days and the active workspace. State the scope and proceed without asking the user to confirm it. Never read another project's transcripts without being asked. Never quietly turn “all” into “recent N”.
3. **Fan out across chat history.** For more than two relevant chats, call Pi's `subagent` tool in parallel with non-overlapping slices of the corpus. Give each child a self-contained brief with the topic, time range, absolute session paths, only the read and search tools it needs, and instructions to track its work with `todo`. Let model and thinking inherit unless an override is supplied. Tell every subagent to order candidates by real modification time, never by UUID name, search for the topic first, then read only the matching chats and their relevant regions, and skip the current chat plus obvious noise (subagent, eval, and test chats). Each returns the same schema, one block per chat: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the Pi session ID. Keep slices small enough to fit the child’s 1,200-byte or 12-line reply limit. Raw transcripts stay with the investigators. For one or two chats, search directly.
4. **Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug.** “My work on X” does not exempt it. Spawn one investigator per relevant source and run them alongside the transcript delegates. Give each the target, relevant context, only the tools needed for that source, and instructions to use `todo`. Ask each investigator "what's the current state, what's been tried and didn't hold, and what are users still reporting". Ask for findings with source references, including when a source turns up nothing. If an integration can't run in a child, check it in the main session when available. Otherwise, name the gap in the brief. Skip this sweep only for pure activity recall with no named target, where history and live state are the entire answer.
5. **Verify against live state.** Check the PRs, branches, and tickets that surfaced with `git` and `gh` where applicable. When the answer hinges on what an agent actually did (the tools it ran, files it read, errors it hit), check the original session transcript, not just a trimmed extract.
6. **Write the brief.** Group by thread, stay on the named topic, and stop once there is enough evidence to explain where the work stands.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, or `[planned, not started]`.
- **Problems.** At most 5 recurring problems. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Cite chat findings by Pi session ID and shared-record findings by their source (PR number, ticket ID, chat permalink, or error-tracker issue). Sanitize private context before any public output.

**Reply:** the brief, to the contract above.
