# Redesign from First Principles

When integrating a new requirement, avoid bolting it onto the existing design. Redesign as if the requirement had been known from the start.

- Read all affected files and understand the current design.
- Ask: "If we were building this from scratch with the new requirement, what would we build?"
- Propagate the change through all affected types, documentation, examples, and design rationale.
- Design the whole change before implementing it incrementally.

Preserve the ability to make future changes without unnecessary constraints from the existing design.
