# Fix Root Causes

Fix the underlying fault rather than where the symptom appears. The root cause is the first point where the system behaves incorrectly or fails to handle a legitimate state.

- Reproduce the issue before making changes. Trace the symptom back to the incorrect logic. Add temporary instrumentation to inspect the actual state when necessary.
- Determine whether the state causing the issue is legitimate. If it is, handle it appropriately. If it is invalid, fix the logic that produced it.
- Avoid masking bugs with guards, retries, suppressed errors, clamped values, or discarded state.
- Identify and fix other instances of the same fault.
- When identifying the root cause requires extensive investigation, propose a lightweight, persistent diagnostic that would make the issue easier to detect.
