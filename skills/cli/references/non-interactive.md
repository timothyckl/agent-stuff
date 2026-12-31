# Non-interactive CLI

Use `bash` to run the actual command a user would run. Prefer the project's documented commands and existing verification harnesses.

## Workflow

1. Identify the command, expected behavior, working directory, and required environment.
2. Run the command with representative inputs. Use isolated data and configuration when the command modifies state.
3. Inspect stdout, stderr, and exit status. Compare the result with the expected behavior.
4. Verify side effects independently, such as files written, records created, or configuration changed.
5. Clean up resources and scratch state created by the run.

## Verification

- Exercise the actual command rather than calling its internal implementation.
- Check failure paths and exit statuses when relevant.
- Preserve the command's exit status when redirecting or piping output.
- Do not treat a successful exit status alone as proof of correct behavior.
- Use the [interactive guide](interactive.md) when behavior depends on a terminal, prompts, or keyboard input.

**Reply:** the command, observed result, exit status, and verification evidence. Report any behavior that could not be verified.
