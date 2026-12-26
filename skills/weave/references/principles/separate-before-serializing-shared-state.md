# Separate Before Serializing Shared State

Determine whether concurrent actors need to modify a shared object or publish independent facts.

- Prefer giving each actor its own file, key, branch, or state directory. Merge the results where the state is read.
- Writing to separate fields within the same `state.json` is still shared mutation.
- When a shared write target is required, serialize access using a lockfile, single writer, sequential phases, or compare-and-swap.

Instructions alone do not provide concurrency control. Before introducing a lock, determine whether the shared state can be eliminated.
