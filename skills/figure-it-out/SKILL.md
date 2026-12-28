---
name: figure-it-out
description: "Design an auditable workflow when no narrower one fits: a large migration, a complex multi-part change, or unattended work. Scale rigor to the task, test hypotheses, and log decisions. Use for /skill:figure-it-out or 'figure it out'."
disable-model-invocation: true
---

# Figure It Out

When the task matches no workflow, design one. The deliverable before any code is the workflow itself: a sequence of phases that scales rigor to the task, tests hypotheses, and records decisions for later review.

## Start

Open a todolist whose first item is to read the Principles section of [weave](../weave/SKILL.md). Then add the phases below as todos.

## Phase A: Frame

Understand the task before starting. State:

- The definition of done as a falsifiable predicate ([Prove It Works](../weave/references/principles/prove-it-works.md)).
- The scope, estimated work, and known blockers.
- The rigor level, biased high. Irreversible decisions and changes with widespread consequences require more rigor. Reversible, low-risk steps require less. Express rigor through verification checks and artifacts.

Present the framing and tradeoffs before committing to a long run. Reversible work proceeds ([Never Block on the Human](../weave/references/principles/never-block-on-the-human.md)), but a multi-hour run requires one checkpoint.

## Phase B: Design the workflow

Decompose the work into small, independently deliverable units. Resolve the riskiest unknowns first. Scaffold and verification come before features ([Foundational Thinking](../weave/references/principles/foundational-thinking.md)).

- Build the verification harness before the work and capture a baseline from the pre-change state.
- For irreversible design decisions, run [architect](../architect/SKILL.md). Skip it for mechanical work whose shape is already defined. Do not run [arena](../arena/SKILL.md) again over a settled design ([Laziness Protocol](../weave/references/principles/laziness-protocol.md)).
- Decide what can run in parallel. Parallelize independent work and give each worker an isolated worktree when editing concurrently ([Separate Before Serializing Shared State](../weave/references/principles/separate-before-serializing-shared-state.md)). Avoid unnecessary delegation. Follow Weave's [Subagents section](../weave/SKILL.md#subagents).
- Record the designed phase list for human review.

Execute the workflow. Add its steps to the todolist between Phase C and Phase D. Apply the Phase C loop to each step and update the Phase D log as each step completes.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advances the goal, and revert it otherwise. Follow [Sequence Work into Verifiable Units](../weave/references/principles/sequence-verifiable-units.md), verifying each unit before starting the next.

- Verify by inspecting the artifact, never by relying on self-reported results. When something passes too easily, question the verification method.
- Pair delegated work with a judge. If a worker circumvents the verification check, reset and strengthen the contract. If the check itself is wrong, correct it in a separate change.
- A verdict is VERIFIED, NOT VERIFIED, or INCONCLUSIVE. Inconclusive is not a pass. Report negative results.

## Phase D: Keep the audit trail

Log the run using [show-me-your-work](../show-me-your-work/SKILL.md). Work of this scale usually warrants committing the decision log so the reviewer can inspect it alongside the diff.

## Phase E: Verify and hand back

Verify the completed work against the Phase A predicate on the real product, not just the verification harness. Encode recurring corrections as verification checks, lint rules, or scripts ([Encode Lessons in Structure](../weave/references/principles/encode-lessons-in-structure.md)).

**Reply:** the designed workflow, the rigor level and why, the decision log path, what was verified against the predicate, and what remains open.
