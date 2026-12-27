# Minimize Reader Load

Reader load is the effort required to understand code. Minimize both the number of layers a reader must trace and the amount of hidden or mutable state they must keep track of.

- Inline wrappers with a single caller, adapters with no alternative implementation, and pass-through methods.
- Minimize the scope of mutable state. Prefer return values over mutations, local variables over fields, fields over module state, and module state over global state.
- Derive values instead of synchronizing state.
- Define invariants once at the boundary rather than repeating them in each consumer.

A new reader should be able to answer two questions within 30 seconds:

- Where does this value come from?
- What can change this value?

If not, reduce the number of layers or the amount of mutable state.
