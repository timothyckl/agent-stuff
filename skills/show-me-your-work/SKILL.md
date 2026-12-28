---
name: show-me-your-work
description: "Keep a reviewable decision log for long-running or unattended work: a TSV file with one row per decision (what, why, evidence, result). Local by default; commit it when a reviewer needs the log to trust the result. Use for /skill:show-me-your-work, autonomous or multi-phase runs, or work reviewed after the user steps away."
disable-model-invocation: true
---

# Show Me Your Work

Keep one canonical log.

## The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a reference, not prose.

Copy `references/decision-log-template.tsv` (the header row) to start a clean log. Columns:

- **ts.** ISO 8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle informed the decision, explain how.
- **evidence.** A link or path that supports the decision: commit SHA, PR number, `file:line`, or an artifact, trace, or screenshot path.
- **result.** The outcome or predicate state: `tests green`, `reverted`, `pixel-diff 0`, `INCONCLUSIVE`, `open`.

Example:

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass
2026-05-24T12:30:00Z	widget	rejected a subagent's work because its screenshots were blank	checked the actual files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
```

## Logging a row

Write each entry in plain language. Describe concrete actions and follow [unslop](../unslop/SKILL.md) for log text.

Use the helper `scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It stamps `ts`, writes the header on first use, strips stray tabs and newlines, and prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote. Appending a row with `printf` also works, provided the same sanitization is applied.

Log decisions and checkpoints, not every action: a chosen alternative, a completed unit with its verification result, a change of approach or revert with its reason, a discovered blocker, or a corrected verification check. For iterative work, log one row per iteration. Skip trivial actions.

A run is one Pi session, including subsequent turns and context compactions. A new session or replacement agent starts a new run. When a run adds to an existing log, its first row has phase `start`, as does its first row after another run's `start` row. Before resuming logging, read the last rows to check whether another run has written to it. A `start` row names the `ts` range of the preceding rows that this run did not write, and its evidence identifies the current Pi session. Use phase `start` for nothing else.

## Where it lives

By default, the log is a working artifact and is not committed. Keep it at `decisions.tsv` in the working directory, or `.audit/<task-slug>.tsv` when several efforts run concurrently. Leave it out of git.

Commit it only when a reviewer needs the log to trust the result.

## Rules

- Append-only. Correct a wrong decision with a new row that supersedes it. Never edit or delete history.
- Prefer evidence produced by committed scripts over one-off manual checks ([Encode Lessons in Structure](../weave/references/principles/encode-lessons-in-structure.md)).

## Audit the log against the transcript

Before handing back, audit the log against the current Pi session transcript at `$PI_SESSION_FILE`. Do not search unrelated session files. If the transcript is unavailable, report the audit as incomplete.

Check this run's rows against what actually happened. Each stretch begins at one of this run's `start` rows, or at the first row if this run created the log, and ends at the next `start` row of another run:

- Check that every row corresponds to a real decision or action.
- Check that each evidence reference resolves and supports the claim.
- Add any unlogged decision, change of approach, or abandoned attempt that shaped the work.

Never edit or remove an existing row during the audit. If a row records an action that did not occur, or its claim or evidence is wrong, append a row that supersedes it with what actually happened and valid evidence. Do not audit rows outside this run's stretches. If this run's work reveals an earlier row is wrong, supersede it.

## Independent review of the log

Before handing back, spawn a fresh subagent to review the decision log and the run's transcript. Inherit the parent model unless the user specifies an override. Self-review is not a substitute. Follow Weave's [Subagents section](../weave/SKILL.md#subagents).

The reviewer identifies what the user should pay attention to without repeating the work:

- Decisions logged with weak or absent evidence.
- Verification steps skipped or claimed without proof in the transcript.
- Risky decisions, premature conclusions, scope creep, or fixes that address symptoms rather than causes.
- Gaps the user might otherwise miss.

Every reply handing back work that produced a log ends with an "Attention" section. Identify the reviewer's model on its own line (`reviewed by <model>`), then list each finding with references to specific rows or transcript entries. If there are no findings, state "No flags".

## Reviewing the log

Read from top to bottom, follow the evidence references, and spot-check. GitHub renders a committed TSV as a table. `column -s$'\t' -t decisions.tsv` renders it in a terminal.

## Composing this skill

Other skills that require a decision log should reference this skill rather than define their own format. Do not restate the columns.
