## Intuition
`k[ ... ]` is a bracket, and brackets mean a stack. When `[` opens, put aside what you have built so far and the repeat count, and start a fresh string. When `]` closes, repeat the fresh string and glue it onto what you put aside.

## Approach
Keep `cur` (the string being built), `k` (the number being read), and two stacks: counts and saved strings. Digit: `k = 10k + d`. `[`: push `k` and `cur`, reset both. `]`: `cur = saved + cur × count`. Letter: append to `cur`.

## Why it works
The stacks hold, for every open bracket, the text before it and its count, innermost on top. A `]` always closes the innermost open bracket, whose content is exactly `cur`.

## Complexity
$O(\text{output length})$ time if appending is done in place; memory the same.

## Pitfalls
- Counts with several digits (`10[z]`).
- Rebuilding strings with repeated `+` in a loop in Java or Python can be quadratic; join lists instead.
