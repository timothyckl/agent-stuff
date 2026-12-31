# Word the prompt

A prompt states the intent and the check for completion. The workflow supplies the steps.

## Put in

- The goal. Say what is wrong or what the user wants.
- The completion condition. It must be possible to verify.
- The proof to show. Ask for real command output, observed behavior, stored values, or before-and-after measurements.
- What the user already knows. Include relevant symptoms, reproduction steps, logs, and links.
- The actual constraints. "Reproduce first", "zero behavior change", and "do not implement yet" each change what the agent does.

## Leave out

- Implementation instructions unless they are genuine constraints.
- A sequence of skills when an existing workflow covers the task.
- Unverified assumptions about the cause of a problem.

## Load the context first

- Use `in-your-own-words` to check the agent's understanding of a complex request.
- Use `recall` to recover previous work.
- Use `how` and `why` to understand unfamiliar code before changing it.
- Use `teach` to understand the reasoning behind an implementation.
- Use `guideme` when the user wants to write the code themselves.

## Design before the plan

- Use prototypes to settle uncertain design decisions.
- Use `architect` to establish types, signatures, and module boundaries.
- Use `arena` when comparing independent approaches would improve the design.
- Use `/plan` once enough is known to produce an implementation plan.
- Give each implementation step a verification condition.

## Follow up short

"Do it", "continue", and "keep going until done" are sufficient when the conversation already holds the necessary context.

State explicitly when starting an unrelated task.

## Before stepping away

- Define completion through checks that can pass or fail.
- Use the Autonomous run workflow and `/loop`.
- Specify the working branch or worktree.
- Establish authorization boundaries before leaving.
- Keep a decision log using `show-me-your-work`.
- Stop and report genuine blockers.

## Steer in one line

- Restate the goal: "Reproduce the bug. Do not fix it yet."
- Name the principle: "Apply Prove It Works. Show me the actual behavior."
- Challenge the approach: "Apply Laziness Protocol. What can we remove?"
- Reassert the boundary: "Verify the current change before starting the next one."
