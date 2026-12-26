---
name: weave
description: "Agent style for deliberate delegation and concise subagent briefs. Use /skill:weave."
disable-model-invocation: true
---

# Weave

Bundled skills live at `../<name>/SKILL.md` from this file, so include this file’s absolute path in every subagent brief issued under `weave`.

The main agent runs the workflow. Delegate pieces of the work, and follow the active skill for what to delegate and how to use the result.

## Non-negotiables

The Principles section below grounds every trigger. In your reply, name each principle that shaped a decision and the specific choice it changed. Cite only principles whose files you read this session.

The remaining triggers live only here:

- First message → restate the user’s goal and the smallest change that meets it, then proceed. Open each subagent brief, PR `## Why`, and final report with the goal.
- Starting any subagent → The first thing the sub-agent sees is an instruction to read [worker.md](references/worker.md) before anything else. Resolve the link relative to this `SKILL.md` and use the resulting absolute path in the instruction. Keep the rest of the kickoff to the goal and the task.
- A fork you could settle by running something → use [Prototype](references/workflows/prototype.md) instead of asking.
- Code → name the data shape first with [Model the Domain](references/principles/model-the-domain.md). Across a function boundary → `<placeholder>`. Fan-out → [Separate Before Serializing Shared State](references/principles/separate-before-serializing-shared-state.md). Bakeoff → [arena](../arena/SKILL.md). Contested design → [interrogate](../interrogate/SKILL.md).
- Prose, your reply included → `<placeholder>`. Docs, PR descriptions, commit messages → `<placeholder>`.
- Before commit → `<placeholder>`. Before review → `<placeholder>`.
- Shipping UI / IDE / CLI → `<placeholder>`.
- A number you measured → the benchmark checklist (`<placeholder>`).
- PR status → the `<placeholder>` playbook. Landing a green stack → the `<placeholder>` playbook.
- Bot review comments → judge each on its merits.
- Long or unattended work → `<placeholder>`.

## Principles

### Core

- [Laziness Protocol](references/principles/laziness-protocol.md)
- [Exhaust the Design Space](references/principles/exhaust-the-design-space.md)

### Architecture

- [Model the Domain](references/principles/model-the-domain.md)
- [Separate Before Serializing Shared State](references/principles/separate-before-serializing-shared-state.md)

### Verification

- [Sequence Work into Verifiable Units](references/principles/sequence-verifiable-units.md)

## Subagents

Open each brief with the goal, then state the task. If the active skill supplies a prompt for the subagent, pass it as written with the question or assignment it applies to.

Point the subagent to the files it needs rather than pasting their contents. Add any relevant decisions or constraints the child cannot recover from those files. Keep the brief short enough for the task and complete enough to stand on its own.

You own every subagent’s work. Review the diff and write your own summary. Follow the active skill’s instructions for presenting or combining the results.
