---
name: teach
description: "Explain a change or subsystem plainly. Use the how and why skills to trace how it works and why it was built that way. Use for 'teach me this', 'help me understand X', or 'explain this change to me'."
disable-model-invocation: true
---

# Teach

Explain what the work is, how it works, and why it was built that way. Leave the code unchanged.

1. Get your bearings. Read the question and enough of the code or diff to identify what the person is asking about. Use the conversation to judge what they already know and why they’re asking. Put the depth where their question is.

2. Read and follow the relevant skills in the current Pi session. Use subagents when a skill requires them. Resolve paths relative to this `SKILL.md`. For a subsystem, read `../how/SKILL.md` and `../why/SKILL.md` in parallel. Follow `how` to trace the implementation and `why` to investigate the rationale. Run independent evidence-gathering calls in parallel where supported. If one finding determines what to inspect next, follow that lead before continuing. Combine the findings and preserve `why`’s confidence language. For a narrower question, use whichever skill answers it.

3. Lead with the answer. If the concept is unfamiliar, name it and give a plain definition. Tie it to the code in front of you. When behaviour is hard to follow, trace one concrete action from start to finish. Include an edge case if it changes the answer.

4. Show, don't only tell. Open the diff or the code when that makes the explanation click. Draw when a picture lands faster than words. For anything with three or more moving parts, draw a short series. Start with the simplest relationship, then redraw the same picture with one piece added each time so the person can see where it fits. Use a text diagram in the terminal or Mermaid where it renders. For spatial ideas like layout, overlap, or scroll position, show the arrangement at each stage. If image generation is available, use a simple whiteboard-style sketch with short labels. A single simple point needs no figure.

5. Give the smallest complete explanation that answers the question. Add depth when the person asks. Follow their communication preferences. Skip process announcements, quizzes, and routine offers to go deeper. End when the question is answered.
