# Prove It Works

Verify the actual outcome before declaring a task complete. Run the feature, read the actual value, or inspect the diff. Do not rely on indirect evidence such as file modification times, self-reports, cached outputs, or successful compilation.

When verification fails, check the verification method before modifying the implementation.

Prefer reproducible verification using existing tests, commands, or temporary scripts. Keep temporary verification artifacts outside the repository and report the results to the user.

If the project lacks a reusable way to verify user-facing behavior, use [create-verification-skill](../../../create-verification-skill/SKILL.md). If its existing verification skill no longer matches the application, use [maintain-verification-skill](../../../maintain-verification-skill/SKILL.md).

Commit verification scripts or tests only when they provide lasting value to the project.
