# Laziness Protocol

Apply when refactoring, evaluating diff size, or considering additional abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem.

- **Consolidate decisions.** Make each decision in one place and pass the result as a simple flag. Do not repeat the same decision in several places.
- **Minimize the diff.** Make the smallest change that solves the problem. Prefer fewer lines over "elegant" boilerplate.
