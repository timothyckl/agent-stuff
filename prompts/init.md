---
description: Create or improve the project AGENTS.md
argument-hint: "[focus or constraints]"
---
Create or update `AGENTS.md` for this repository.

The goal is a compact instruction file that helps future Pi sessions avoid mistakes and ramp up quickly. Every line should answer: “Would an agent likely miss this without help?” If not, leave it out.

User-provided focus or constraints (honor these):
$ARGUMENTS

## How to investigate

Read the highest-value sources first:
- `README*`, root manifests, workspace config, and lockfiles
- build, test, lint, formatter, typecheck, and codegen config
- CI workflows and pre-commit or task-runner config
- existing instruction files (`AGENTS.override.md`, `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`, `.cursorrules`, `.github/copilot-instructions.md`)
- project-local Pi config and resources under `.pi/`

If the architecture is still unclear after reading config and docs, inspect a small number of representative code files to find the real entrypoints, package boundaries, and execution flow. Prefer files that explain how the system is wired together over random leaf files.

Prefer executable sources of truth over prose. If docs conflict with config or scripts, trust the executable source and keep only what you can verify.

## What to extract

Look for the highest-signal facts for an agent working in this repository:
- exact developer commands, especially non-obvious ones
- how to run a single test, a single package, or a focused verification step
- required command order when it matters, such as `lint -> typecheck -> test`
- monorepo or multi-package boundaries, ownership of major directories, and real app or library entrypoints
- framework or toolchain quirks: generated code, migrations, codegen, build artifacts, environment loading, dev servers, and deployment flow
- repository-specific style or workflow conventions that differ from defaults
- testing quirks: fixtures, integration-test prerequisites, snapshot workflows, required services, and flaky or expensive suites
- important constraints from existing instruction files worth preserving

Good `AGENTS.md` content is usually hard-earned context that took reading multiple files to infer.

## Questions

Only ask the user questions if the repository cannot answer something important. Use the `questionnaire` tool for one short batch at most.

Good questions cover:
- undocumented team conventions
- branch, pull-request, or release expectations
- missing setup or test prerequisites that are known but not documented

Do not ask about anything the repository already makes clear.

## Writing rules

Include only high-signal, repository-specific guidance such as:
- exact commands and shortcuts an agent would otherwise guess incorrectly
- architecture notes that are not obvious from filenames
- conventions that differ from language or framework defaults
- setup requirements, environment quirks, and operational gotchas
- references to existing instruction sources that matter

Exclude:
- generic software advice
- long tutorials or exhaustive file trees
- obvious language conventions
- speculative claims or anything you could not verify
- duplicated content better kept in another instruction file

When in doubt, omit.

Prefer short sections and prose over bullet points; use a list only when items are genuinely parallel facts an agent scans rather than reads. Keep simple repositories simple. For large repositories, summarize only the structural facts that change how an agent should work.

If `AGENTS.md` already exists in the repository root, improve it in place rather than rewriting it blindly. Preserve verified useful guidance, remove fluff or stale claims, and reconcile it with the current codebase.
