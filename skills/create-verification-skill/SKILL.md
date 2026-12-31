---
name: create-verification-skill
description: "Generate a project-local verification skill that drives an application the way a user does, regardless of language, framework, or platform. Use for /skill:create-verification-skill, 'make a control skill for this repo', or when a project has no scripted way to prove its behavior."
disable-model-invocation: true
---

# Create a verification skill

A project needs a reproducible way to drive the real application and prove behavior: launch it, exercise a feature the way a user would, and capture evidence. Generate this as a project-local skill (`.pi/skills/verify-<app>/`) tailored to the repository.

Write the generated skill for an agent that has never seen the application and may encounter it midway through a task.

## 1. Interview the repository

Answer these from the codebase and only ask the user what you cannot observe:

- **Surface:** What does a user actually touch? A web UI, CLI/TUI, desktop app, API, mobile app, or library? A repository can have several; pick the primary one and note the rest.
- **Run:** How does the application start locally? Prefer the repository's documented development command. Note ports, environment variables, seed data, and authentication.
- **Drive:** How can an agent interact with it programmatically? Prefer existing test harnesses, scripts, terminal session helpers, accessible endpoints, or debugging interfaces. Otherwise, use [ui](../ui/SKILL.md) for supported graphical interfaces, [cli](../cli/SKILL.md) for CLI/TUI applications, or direct protocol requests for services.
- **Observe:** What evidence can be captured? Screenshots, terminal transcripts, response bodies, logs, exit codes, or stored state.
- **Isolate:** Can two instances run side by side using separate ports, data directories, or profiles? If not, document the restriction in the generated skill and prevent concurrent access to the shared instance.

If the checkout doesn't build or start as-is, fix that first or report the blocker precisely before generating. A skill written against a broken base teaches incorrect steps. When an irrelevant missing asset blocks startup, the generated skill may create it, clearly marked as verification scaffolding, and remove it during cleanup.

## 2. Generate the skill

Write `.pi/skills/verify-<app>/SKILL.md` with YAML frontmatter (`name: verify-<app>` and a `description` that names the application, the surface, and when to use it) and these sections, each grounded in what the interview actually found. Leave no placeholders.

- **Launch:** The exact command that starts the application for verification, and how to tell it's ready. Launch must reach a usable state from an empty data directory, including any migrations and seed data. Ready means usable, not just that a process responds. Include teardown. For a short-lived CLI or TUI, launch means preparing the executable or its dependencies once, then starting each drive in an isolated session where appropriate.
- **Doctor:** One read-only check that determines whether the instance is suitable for verification. Check process state, version or build, resource ownership, and authentication where applicable. Run it whenever anything looks wrong.
- **Drive:** The harness recipe with real selectors or commands from the repository, not examples. Prefer stable handles such as accessibility labels, data attributes, prompt strings, and route paths over coordinates and tab order.
- **Evidence:** What to capture for proof and where it goes. Exercise the real user path, not internal setters or test-only endpoints. Capture the action and resulting state, not just the final screen. Verify side effects alongside visible behavior. Use mocks only where a production boundary already isolates the external system. When the safe path is a dry-run or test mode, verify what it actually skips by observing its effects rather than trusting its name.
- **Cleanup:** How to tear down instances the run created. Never kill by process name; kill what you started. Cleanup removes instances and scratch state, never the evidence. Proof artifacts survive teardown in a location the skill names.
- **Helpers:** Any script the skill ships is directly runnable and its invocation is documented in the skill body.

## 3. Seed the feature map

Create `.pi/skills/verify-<app>/features/README.md` plus one file per user-facing feature you can identify. Aim for the top 3–5 to start, from routes, commands, menus, or documentation.

Follow the [example feature map](references/feature-map-example/README.md), with a README index and one file per feature.

Each file answers, from the user's point of view: what the feature is, how to reach it, how to drive it with the harness, and what observable end state proves it works.

The four H2s are:

- `Sub-features`
- `How to get to it (user POV)`
- `Driving it with <harness>`
- `Gotchas`

If the seed data lacks a precondition that a journey needs, the journey reports a failure and the reason goes in that feature's `Gotchas`. Never weaken the journey to make it pass.

The map is the repository's maintained verification source. A proof that drives one convenient entry point is incomplete when the map lists others.

## 4. Prove the generated skill before handing it over

Run its own instructions end to end once: launch, doctor, drive one mapped feature, capture evidence, and clean up. One feature is enough; the map exists so later runs can cover the rest.

After cleanup, confirm the evidence still exists at the named location. Cleanup that removes the proof fails this step.

Fix what fails, and run the generated cleanup after every failed iteration so broken attempts don't strand processes or resources.

A generated skill that was never executed is a draft, not a deliverable.

If you proved it in a substitute environment rather than the real target, list every setup step the substitute performed that the target will not. Those steps remain unverified until a run on the real target covers them.

## 5. Maintenance

Point the user at [maintain-verification-skill](../maintain-verification-skill/SKILL.md) for keeping the map accurate as the application changes. Suggest a cadence only if they ask.
