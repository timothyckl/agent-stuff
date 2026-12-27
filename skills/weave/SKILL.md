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
- Code → name the data shape first with [Model the Domain](references/principles/model-the-domain.md). Across a function boundary → [architect](../architect/SKILL.md). Fan-out → `swarm` (not yet implemented). Bakeoff → [arena](../arena/SKILL.md). Contested design → [interrogate](../interrogate/SKILL.md).
- Prose, your reply included → [unslop](../unslop/SKILL.md). Docs, PR descriptions, commit messages → `<placeholder>`.
- Before commit → run [unslop](../unslop/SKILL.md) on the diff. Before review → `<placeholder>`.
- Shipping browser UI → [agent-browser](../agent-browser/SKILL.md). Shipping native macOS UI → [native-ui](../native-ui/SKILL.md). Shipping CLI / TUI → `<placeholder>`.
- A number you measured → the benchmark checklist (`<placeholder>`).
- PR status → the `<placeholder>` playbook. Landing a green stack → the `<placeholder>` playbook.
- Bot review comments → judge each on its merits.
- Long or unattended work → `<placeholder>`.

## Principles

### Core

- [Laziness Protocol](references/principles/laziness-protocol.md). When refactoring or considering a new abstraction, prefer deletion and the smallest change that solves the problem.
- [Exhaust the Design Space](references/principles/exhaust-the-design-space.md). When a novel interaction or architectural choice has no clear precedent, build and compare two or three prototypes before committing to one.
- [Foundational Thinking](references/principles/foundational-thinking.md). Before writing logic, decide on the core types and data structures, what to scaffold first, and what concurrent work needs to share.
- [Minimize Reader Load](references/principles/minimize-reader-load.md). When code is hard to trace, reduce unnecessary layers, collapse wrappers with a single caller, and narrow the scope of mutable state.

### Architecture

- [Model the Domain](references/principles/model-the-domain.md). When stateful logic relies on scattered branches or repeated assumptions, encode those rules in types or data structures that rule out invalid states.
- [Separate Before Serializing Shared State](references/principles/separate-before-serializing-shared-state.md). When concurrent workers might write to the same file, branch, key, or object, give them separate targets where possible. Serialize only the writes that must share a target.

### Verification

- [Sequence Work into Verifiable Units](references/principles/sequence-verifiable-units.md). Break sweeps, migrations, and stacked changes into small steps. Verify each one before moving on.
- [Prove It Works](references/principles/prove-it-works.md). Before calling a change done, verify the expected behavior on the actual surface the user will use. A passing build alone is not proof.
- [Fix Root Causes](references/principles/fix-root-causes.md). When debugging, trace the symptom to the first point where the system goes wrong and fix it there. Add a guard only if the condition it handles can legitimately occur.

### Delegation

- [Guard the Context Window](references/principles/guard-the-context-window.md). When large outputs, long files, repeated reads, or parallel planning fill the context window, delegate the bulky work and keep only summaries in the main thread.

## Subagents

Open each brief with the goal, then state the task. If the active skill supplies a prompt for the subagent, pass it as written with the question or assignment it applies to.

Point the subagent to the files it needs rather than pasting their contents. Add any relevant decisions or constraints the child cannot recover from those files. Keep the brief short enough for the task and complete enough to stand on its own.

You own every subagent’s work. Review the diff and write your own summary. Follow the active skill’s instructions for presenting or combining the results.
