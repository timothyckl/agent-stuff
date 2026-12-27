# Prove It Works

Verify the actual outcome before declaring a task complete. Run the feature, read the actual value, or inspect the diff. Do not rely on indirect evidence such as file modification times, self-reports, cached outputs, or successful compilation.

When verification fails, check the verification method before modifying the implementation.

Prefer reproducible verification using existing tests, commands, or temporary scripts. Keep temporary verification artifacts outside the repository and report the results to the user.

Commit verification scripts or tests only when they provide lasting value to the project.
