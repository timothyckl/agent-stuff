---
name: arena
description: "Run independent subagents on the same task, pick a base, and graft in the strongest ideas from the other candidates. Use for /skill:arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape."
disable-model-invocation: true
---

# Arena

Open a `todo` list with one entry per phase, using these exact names in order: `Frame`, `Fan out`, `Cross-judge`, `Pick`, `Graft`, `Verify`. Do this before launching any subagents.

## Phase A: Frame

Every candidate gets the same task brief, so the brief is the contract.

1. State the artifact each candidate is producing. If called from [architect](../architect/SKILL.md), ask for competing designs, not implementation changes.
2. Derive a rubric of 3–6 concrete, gradable criteria for this task. Use it to pick a base in Phase D. Candidates see the task, not the rubric.
3. Use three runners by default:

   | Model | Pi model ID | Thinking |
   |---|---|---|
   | Muse Glimmer 1.5 | `llama.cpp/ggml-org/Muse-Glimmer-1.5-30B-GGUF:Q4_K_M` | `high` |
   | Qwen4-35B-A3B | `llama.cpp/ggml-org/Qwen4-35B-A3B-GGUF:Q4_K_M` | `high` |
   | Gemma 4 26B-A4B | `llama.cpp/ggml-org/gemma-4-26B-A4B-it-GGUF:Q8_0` | `medium` |

   Use model and thinking settings supplied by the user or [weave](../weave/SKILL.md) in place of these defaults. If a runner should inherit the parent model, omit `model` for that call. Use more runners when the task calls for more design directions, or repeat a model when the work benefits from multiple attempts rather than different model judgments.
4. Give each candidate a separate output location: a Git worktree where possible, otherwise a path such as `/tmp/arena-<task>/candidate-1/`. Pi starts each child in the parent’s working directory, so give it the absolute output path and tell it to write only there.

## Phase B: Fan out

Submit all candidate `subagent` calls in one batch. Pi runs one `llama.cpp` call at a time, so the default runners queue. Cloud calls can run in parallel.

Give each candidate a self-contained brief with the same task and grounding, its assigned output path, and only the tools it needs. Do not share one candidate’s output with another. Have each candidate write its artifact and return the path plus a short rationale naming the alternatives it considered and what it rejected. The reply must fit within 1,200 bytes and 12 lines.

If a candidate fails to produce an artifact, note the dropout and continue with the others. If fewer than two usable candidates remain, report that there is no meaningful comparison.

## Phase C: Cross-judge

After the candidates finish, read each artifact end to end and record your scores against the rubric before asking for the judge’s verdict.

Start one fresh judge. The default pool is Qwen at `high`, then Gemma at `medium`, using the exact model IDs above. Choose the first from a different model family than the parent. Compare families, not the shared `llama.cpp` provider. If the parent’s family is unknown, use the first judge and say the family check did not run. If a judge fails, try the next eligible entry. If none qualifies or succeeds, skip the judge and say why.

Give the judge only read tools, the rubric, and the candidate paths. Do not give it your scores. Ask for a compact scorecard by candidate and criterion, plus a recommendation for the base.

## Phase D: Pick a base

The main agent makes the final choice; the cross-judge’s verdict is advisory.

Compare your criterion-by-criterion scores with the judge’s verdict if Phase C ran. If you disagree, read both rationales and resolve the difference against the rubric.

Pick the base a future maintainer can extend most easily without breaking invariants. On a tie, prefer the simpler boundary or smaller API.

## Phase E: Graft

Revisit each losing candidate for ideas worth bringing into the base, usually one or two per candidate. Adapt each graft so it fits the chosen design. Don’t paste mechanically.

If the candidates converge on one shape, note the agreement and keep that shape without grafting. If they diverge because the brief was underspecified, clarify it and rerun rather than averaging incompatible designs.

## Phase F: Verify

Verify the synthesized artifact against the rubric and the task’s relevant checks. If verification exposes a flawed brief, reframe and rerun. If another candidate caught a problem you missed, return to Phase E and revisit the graft.

## Outputs

Return one synthesized artifact and a short synthesis note directly in the current chat. Do not save either to a file.

The note should name the base and why it won, the judge’s verdict or why judging was skipped, what was grafted or rejected and why, any convergence or dropouts, and the verification result.
