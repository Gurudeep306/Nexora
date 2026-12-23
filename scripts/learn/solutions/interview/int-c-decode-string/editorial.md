## Intuition
A bracket pauses the current text and starts a new one inside; a closing bracket finishes the inner text and glues k copies onto the paused one. "Pause and resume later" is exactly what a stack is for.

## Approach
Keep the text being built (`cur`) and the number being read (`num`). Digit: `num = num·10 + d`. `[`: push (cur, num), start `cur = ""`, `num = 0`. `]`: pop (prev, k), set `cur = prev + cur × k`. Letter: append to `cur`. Print `cur`.

Example: `3[a2[c]]`: inside, `2[c]` gives `cc`, so `acc`, then three times: `accaccacc`.

## Why it works
Each `[` saves the text written so far at that level and the count for the new level; brackets are balanced, so each `]` closes the most recent `[`, which is the top of the stack. By induction on nesting depth, `cur` at a `]` is the fully unpacked inside of that bracket.

## Complexity
O(output size × depth) in the worst case because of string copying (at most 10⁵ × a few here); O(output) memory.

## Pitfalls
- Counts can have several digits (`12[a]`): build the number, do not read one digit.
- Letters after a closing bracket belong to the outer level, which is why `cur` continues after the pop.
