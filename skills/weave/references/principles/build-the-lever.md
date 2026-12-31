# Build the Lever

When the work isn't trivial, build the tool that does it (a codemod, script, generator, or rerunnable check) instead of doing it by hand. The threshold is complexity, not repetition. Skip the tool only for a couple of obvious edits.

- Do the first unit by hand, then build the tool and prove it by rerunning it on that unit. Make it safe to rerun.
- Prefer a deterministic tool over delegation. When delegating, write the recipe, verification contract, and constraints as one skill the subagents read and cannot edit.
- Applying this produces a file. Retain the script, codemod, generator, or delegate skill as evidence. Commit it when it provides lasting value to the project.
- Build the smallest tool that does or proves the job, not a framework.
