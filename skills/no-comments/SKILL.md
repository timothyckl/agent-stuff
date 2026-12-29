---
name: no-comments
description: "Review comments independently, fix underlying code problems, and encode constraints where possible."
disable-model-invocation: true
---

# No Comments

Spawn a fresh subagent to review comments. Act on accepted findings and defer to its independent perspective.

## Scope

Use the caller's files or diff. Otherwise, use the current diff against the base branch, defaulting to `main`, including the working tree.

## Steps

1. Spawn a subagent and instruct it to read [comment-reviewer.md](references/comment-reviewer.md) using its absolute path. Pass the scope and choose a reasoning level appropriate for the task. Follow Weave's [Subagents section](../weave/SKILL.md#subagents). Do not restate the reviewer's rules.
2. Inspect its report and diff. Reject application-code edits, changes outside the scope, deletions that violate the exceptions, incorrect `REFACTOR REQUIRED` findings, and flags against intentionally retained code. Findings that expose unclear internal code remain actionable. Do not restore those comments. Retain comments only with evidence that a permitted exception applies. Check for missed diagnostic suppressions. Suppressions of correctness or safety checks remain actionable `REFACTOR REQUIRED` findings. Before accepting uncertain findings about `IMPORTANT` or `do not remove` comments, trace the relevant symbol or use [why](../why/SKILL.md). If a deletion remains ambiguous, do not restore the comment. If a retained comment cannot be justified, delete it. Revert and rerun a rejected review once, naming the failure. If the second review is rejected, report the unresolved findings and fail the skill.
3. Fix trivial accepted findings directly by deleting dead paths, dropping unnecessary parameters, or using the correct API. If any fix requires structural changes, run [architect](../architect/SKILL.md) once for the accepted findings and surrounding code. Stop at the sketch.
4. Implement the smallest root-cause fix within scope. Remove every identified workaround. If the root cause is outside the scope, make the smallest in-scope fix and report what remains unresolved. Follow [Fix Root Causes](../weave/references/principles/fix-root-causes.md) and [Redesign from First Principles](../weave/references/principles/redesign-from-first-principles.md). Neither principle permits expanding the scope. Do not add guards that merely suppress symptoms.
5. For comments claiming constraints, such as `do not remove`, `do not change wording`, or `talk to X before changing`, retain those concerning external constraints that cannot be changed. Offer the simplest in-scope type constraint, runtime check, test, or CI lint rule. Wait for user approval. Unattended runs and evaluations require prior approval. If approved, encode the constraint and delete the comment. Otherwise, delete the comment, report the unenforced constraint, and outline any out-of-scope work.
6. Report the deletion count, restored comments, reruns, architecture sketch, fixes, proposed and implemented constraint checks, unenforced constraints, and unresolved work.
