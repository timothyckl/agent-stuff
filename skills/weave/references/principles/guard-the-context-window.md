# Guard the Context Window

Apply when context is filling up due to large outputs, long files, repeated reads, or planning multiple parallel tasks. Delegate context-heavy work to subagents and retain only summaries in the main thread.

Context overflow degrades reasoning quality, causes information loss during compression, and interrupts progress.

Limit the scope of each phase, cap the number of files and turns, and account for the context consumed by tools and their outputs.
