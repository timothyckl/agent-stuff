### Prototype

**Own the design decision, not the code. The prototype is disposable. The actual implementation follows [Feature](feature.md).**

Unlike the [Laziness Protocol](../principles/laziness-protocol.md), prototyping prioritizes exploration over the smallest change. Prioritize speed over polish. Skip planning and production code quality requirements. Focus on finding the right design cheaply. Propose alternatives beyond those requested by the user. Discard approaches and explore others.

1. Define the decision the prototype must resolve: layout, interaction, density, behavior, timing, or approach. If there is no decision to resolve, use [Feature](feature.md).
2. Gather references when the design direction is unclear. Search for prior art, summarize themes, palettes, and layouts, and let the user choose directions before building. Skip this step when the direction is established.
3. Build the prototype in an isolated scratch directory, separate from production source.
   - For browser-based visual decisions, use vanilla HTML/CSS/JS or the lightest stack that renders the idea, CDN dependencies, and a development server with hot reload. For native macOS decisions, use the lightest native surface that demonstrates the interaction.
   - For behavioral or timing decisions, write the smallest script that demonstrates the behavior.
   - Do not introduce production frameworks, tests, or abstractions.
4. When comparing alternatives, label each variant and provide a shared mechanism for switching between them using buttons or a keypress. Follow the [Exhaust the Design Space](../principles/exhaust-the-design-space.md) principle.
5. Verify each variant using the appropriate method.
   - For visual decisions, capture screenshots and interact with each variant. Use [agent-browser](../../../agent-browser/SKILL.md) for browser variants and [native-ui](../../../native-ui/SKILL.md) for native macOS variants.
   - For behavioral or timing decisions, observe the behavior by logging timings, printing outputs, or watching the render.
   - Use direct observation rather than test assertions.
6. Present the alternatives, tradeoffs, and recommendation. The deliverables are the design decision and the disposable prototype. Use [Feature](feature.md) for implementation or [architect](../../../architect/SKILL.md) for architectural design.

**Reply:** Present the variants explored, observed evidence, tradeoffs, recommendation, and scratch directory path. Explicitly state that the prototype is disposable.
