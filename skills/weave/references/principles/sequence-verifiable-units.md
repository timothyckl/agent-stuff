# Sequence Work into Verifiable Units

Break work into small units that each end in a verifiable state. Verify each unit before proceeding to the next.

For sweeps, migrations, or repeated edits:

1. Start from a known-good state.
2. Make one change.
3. Run the relevant checks.
4. Proceed only when the checks pass.

Verify each unit even when a tool performs the edits.

Order commits and PRs so reviewers can verify the work incrementally:

- Introduce the failing test before the fix.
- Remove unnecessary code before restructuring.
- Establish the baseline before applying the change.

Each commit must stand on its own.
