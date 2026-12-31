---
name: strand
description: "Guide users through Weave and its supporting skills, workflows, principles, and extensions. Use for /skill:strand."
disable-model-invocation: true
---

# Strand

Answer the user's question about their agentic tooling, give them a prompt they can send, and link the file the answer came from. For a help question, do not start the work.

A message that explicitly asks for work under Weave is not a help question. Read [weave](../weave/SKILL.md) and do the work under it.

This file maps questions to the skills and references that hold the answers. Those files own the details. Read the relevant file before recommending it, and trust it when it disagrees with this map.

## Find out what they need

Infer the need from the message and conversation:

- Start a task with Weave.
- Pick a skill, workflow, or principle.
- Formulate a prompt.
- Troubleshoot a run.
- Customize their tooling.

Ask a focused question only when the need is unclear.

Check the state that changes the answer, and mention it only when relevant:

- No `verify-*` skill or application harness in the project means agents may lack a reproducible way to verify application behavior. Mention [create-verification-skill](../create-verification-skill/SKILL.md) when appropriate.
- Subagents inherit the parent model and thinking level unless the calling skill or user specifies otherwise. Read the relevant skill for its defaults.

## Start a task with Weave

Use `/skill:weave` with a goal and a check that can pass or fail. Weave provides principles, workflows, and delegation instructions.

A good prompt states the intended outcome, relevant constraints, and how to verify completion. Avoid prescribing a sequence of skills when an existing workflow already covers the task.

Read [Prompting](references/prompting.md) before helping the user formulate a prompt.

## Pick a skill

Recommend Weave for non-trivial development work. Name a skill directly when the user wants a specific capability.

| The user wants to | Skill |
|---|---|
| Perform development work with rigor | [weave](../weave/SKILL.md) |
| Confirm the agent understood their intent | [in-your-own-words](../in-your-own-words/SKILL.md) |
| Improve a prompt without expanding its scope | [sharpen](../sharpen/SKILL.md) |
| Understand how code works | [how](../how/SKILL.md) |
| Understand why code is shaped a certain way | [why](../why/SKILL.md) |
| Understand a change or subsystem plainly | [teach](../teach/SKILL.md) |
| Implement a change themselves with guidance | [guideme](../guideme/SKILL.md) |
| Recover recent working context | [recall](../recall/SKILL.md) |
| Find what a change could break elsewhere | [blast-radius](../blast-radius/SKILL.md) |
| Establish types, signatures, and module structure | [architect](../architect/SKILL.md) |
| Compare independent attempts at the same task | [arena](../arena/SKILL.md) |
| Delegate parallel work or exploration | [swarm](../swarm/SKILL.md) |
| Challenge a design or change through adversarial review | [interrogate](../interrogate/SKILL.md) |
| Fix a bug through a failing regression test | [tdd](../tdd/SKILL.md) |
| Review unnecessary comments and underlying code problems | [no-comments](../no-comments/SKILL.md) |
| Remove unnecessary complexity and AI writing patterns | [unslop](../unslop/SKILL.md) |
| Write technical documentation or PR descriptions | [technical-writing](../technical-writing/SKILL.md) |
| Interact with or verify graphical interfaces | [ui](../ui/SKILL.md) |
| Interact with or verify terminal interfaces | [cli](../cli/SKILL.md) |
| Create an application verification skill | [create-verification-skill](../create-verification-skill/SKILL.md) |
| Maintain an existing verification skill | [maintain-verification-skill](../maintain-verification-skill/SKILL.md) |
| Validate a performance measurement | [benchmark-checklist](../benchmark-checklist/SKILL.md) |
| Design a workflow for large or complex work | [figure-it-out](../figure-it-out/SKILL.md) |
| Record and audit decisions during a run | [show-me-your-work](../show-me-your-work/SKILL.md) |
| Manage branches, commits, and pushes | [git](../git/SKILL.md) |
| Manage GitHub issues, PRs, and CI | [github](../github/SKILL.md) |
| Work with Google Workspace services | [gwscli](../gwscli/SKILL.md) |
| Read a local PDF | [parse](../parse/SKILL.md) |
| Summarise code, research, or lecture material | [summarise](../summarise/SKILL.md) |
| Extract durable lessons from a session and propose skill improvements | [reflect](../reflect/SKILL.md) |

If an available skill is missing from this table, read its frontmatter and route by its description.

Close calls:

- `how` explains mechanics. `why` explains rationale. `teach` explains both plainly.
- `guideme` guides the user's implementation without writing the code for them.
- `arena` compares competing attempts. `swarm` distributes work or races workers.
- `interrogate` challenges a change or design. `blast-radius` investigates consequences outside the diff.
- `figure-it-out` designs a workflow when no narrower one fits. Autonomous run drives work toward a completion condition.
- `create-verification-skill` establishes application verification. `maintain-verification-skill` keeps it accurate.

## Workflows and principles

Workflows are references inside Weave, not independently invoked skills. Describe the task under `/skill:weave` to select the relevant workflow.

| The user wants to | Workflow |
|---|---|
| Settle a decision through an experiment | [Prototype](../weave/references/workflows/prototype.md) |
| Add behavior | [Feature](../weave/references/workflows/feature.md) |
| Reproduce and fix a failure | [Bug fix](../weave/references/workflows/bug-fix.md) |
| Restructure code without changing behavior | [Refactoring](../weave/references/workflows/refactoring.md) |
| Diagnose and fix a slowdown | [Perf issue](../weave/references/workflows/perf-issue.md) |
| Improve a metric through repeated experiments | [Hillclimb](../weave/references/workflows/hillclimb.md) |
| Continue until a checkable condition is met | [Autonomous run](../weave/references/workflows/autonomous-run.md) |
| Prepare and open a PR | [Opening a PR](../weave/references/workflows/opening-a-pr.md) |
| Drive a PR to merge-ready | [Babysit](../weave/references/workflows/babysit.md) |
| Independently verify and merge PRs | [Shipping](../weave/references/workflows/shipping.md) |

Principles are references under `../weave/references/principles/`. The Principles section of [weave](../weave/SKILL.md) explains when each applies.

The user can name a principle directly, such as "apply Prove It Works and show me the real output."

## Extensions and prompt templates

Read the implementation before explaining an extension's behavior.

- `/loop`: Repeat work until a completion condition is met. See [Autonomous run](../weave/references/workflows/autonomous-run.md) and [loop.ts](../../extensions/loop.ts).
- `subagent`: Delegate work to context-isolated agents. See [subagents](../../extensions/subagents/index.ts).
- `todo`: Track progress through multi-step work. See [todo.ts](../../extensions/todo.ts).
- `questionnaire`: Collect user decisions when needed. See [questionnaire.ts](../../extensions/questionnaire.ts).
- `/plan`: Draft an implementation plan without modifying files. See [plan.md](../../prompts/plan.md).
- `/init`: Create or improve project instructions in `AGENTS.md`. See [init.md](../../prompts/init.md).

For other extension questions, inspect `../../extensions/`.

## Fix a run that went wrong

| Symptom | Fix |
|---|---|
| Weave's instructions stopped applying | Invoke `/skill:weave` again for the current task. |
| The agent misunderstood the task | Use `in-your-own-words` to confirm intent before continuing. |
| Runs consume too many tokens | Reduce unnecessary delegation and use appropriate models and thinking levels. |
| Local subagents are not running concurrently | Local `llama.cpp` subagent calls run sequentially. |
| Parallel agents overwrite each other's work | Give each writing agent a separate worktree or output location. |
| A loop continues without finishing | Define a checkable exit condition rather than a duration. |
| The agent claims success from a passing build | Apply Prove It Works and request evidence of actual behavior. |
| The agent repeats unsuccessful fixes | Apply Fix Root Causes and reconsider the evidence behind the approach. |

For a run that drifts, [Prompting](references/prompting.md) contains ways to steer it.

## Customize the tooling

- Edit a skill's `SKILL.md` to change its behavior.
- Add reusable workflows under `../weave/references/workflows/`.
- Add general decision-making principles under `../weave/references/principles/`.
- Update Weave's routing instructions when adding a workflow or principle.
- Apply Encode Lessons in Structure when a recurring instruction can become an executable check or tool.
- Use [reflect](../reflect/SKILL.md) after a session to identify durable lessons and propose improvements to existing skills. Review and approve the proposals before applying them.

Prefer changing the existing source of truth over adding another instruction.

## Reply

Lead with the answer. Give at most one example prompt, adapted from [Recipes](references/recipes.md) when one fits. Link the relevant source files. Keep the answer short unless the user requests the full map.
