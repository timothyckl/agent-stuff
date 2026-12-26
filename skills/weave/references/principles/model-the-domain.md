# Model the Domain

Apply when writing stateful logic, working with extensive branching, or repeating assumptions about data structures across files.

Represent the domain through data structures rather than scattered conditionals. Choose structures that make invalid states unrepresentable and eliminate unnecessary branches.

- Use state machines instead of scattered booleans or phase checks.
- Use typed models instead of loose parameters.
- Use maps, registries, or discriminated unions instead of branching across files.
- Use reducers instead of ad hoc mutations.
- Use indexes, queues, or normalized collections where appropriate for the access pattern.

Keep the existing code simple when the structure is clear, local, and unlikely to grow. Avoid abstractions that introduce indirection without eliminating branches or invalid states.

Reconsider the data structure when adding another branch to an if/else chain or introducing another boolean that must stay in sync with an existing one.
