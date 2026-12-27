# Foundational Thinking

Define core types and data structures before writing logic. Identify all access patterns and choose structures that suit the most common ones. Eliminate structural duplication rather than individual repeated lines.

Before sharing state between concurrent actors, determine whether concurrent modifications can affect correctness. If they can, isolate the state.

Remove dead code before establishing foundations that benefit subsequent work, such as CI, tests, and shared types.

Keep commits small and single-purpose.
