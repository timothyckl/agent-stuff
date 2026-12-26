# Code

Review the specified changes. Default to comparing the current working state against the base branch.

- Remove redundant comments and comments inconsistent with local conventions.
- Remove unnecessary defensive checks and exception handling from trusted code paths.
- Replace casts to `any` that bypass type checking.
- Simplify excessive nesting using early returns where appropriate.
- Correct patterns inconsistent with the surrounding codebase.

Preserve existing behavior unless correcting an obvious bug.
