# Prompts worth copying

Replace the placeholders with actual goals, paths, constraints, and completion conditions.

## Understand

- `/skill:in-your-own-words <request>`
- `/skill:sharpen <prompt>`
- `/skill:how Explain how <subsystem> works.`
- `/skill:why Explain why <decision> was made.`
- `/skill:teach Explain this change and its trade-offs.`
- `/skill:guideme Guide me through implementing <feature>.`
- `/skill:recall Catch me up on my work on <topic>.`

## Build

- Bug: `/skill:weave <symptom>. Reproduce first, then fix and verify.`
- Feature: `/skill:weave Add <behavior>. Verify that <existing behavior> remains unchanged.`
- Refactoring: `/skill:weave Restructure <code> with zero behavior change. Capture the current behavior first.`
- Test-driven fix: `/skill:tdd Reproduce <bug> with a failing test, then fix it.`
- Performance: `/skill:weave <operation> takes <time>. Trace the cause and show before-and-after measurements.`
- Iterative improvement: `/skill:weave Hillclimb <metric> toward <target> without breaking <constraints>.`

## Design and plan

- `/skill:weave Prototype competing approaches to <feature>. Compare their behavior.`
- `/skill:architect Establish the types and module structure for <feature> before implementation.`
- `/skill:arena Compare independent designs for <problem>.`
- `/plan Implement <settled design> in small, verifiable steps.`
- `/skill:figure-it-out Design and execute a workflow for <complex task>.`

## Review and verify

- `/skill:interrogate Review this branch. Prove each finding. Do not modify the code.`
- `/skill:blast-radius What could this change break outside the diff?`
- `/skill:swarm Verify each package independently and return one report.`
- `/skill:create-verification-skill Create a verification skill for this application.`
- `/skill:maintain-verification-skill Audit the existing verification skill.`
- `/skill:benchmark-checklist Validate this performance measurement.`

## Ship

- `/skill:weave Open a PR with ordered commits and verification evidence.`
- `/skill:weave Check on PR <number>. Report only.`
- `/skill:weave Address the review threads on PR <number>.`
- `/skill:weave Babysit PR <number> until merge-ready.`
- `/skill:weave Independently verify and land the stack.`

## Unattended work

- `/skill:weave Run autonomously toward <goal>. Done means <checks>. Work in a separate worktree off <base>. Use the loop and keep a decision log. Stop on genuine blockers.`
- `/skill:show-me-your-work Review the decisions and evidence from the previous run.`
- `/skill:recall Reconstruct where I left off on <task>.`

## Maintain the tooling

- `/skill:weave Create a reusable workflow for <task>.`
- `/skill:weave Apply Encode Lessons in Structure to <recurring mistake>.`
- `/init Update the project instructions with the conventions established during this task.`
- `/skill:reflect Extract durable lessons from this session and propose improvements to the skills we used.`
