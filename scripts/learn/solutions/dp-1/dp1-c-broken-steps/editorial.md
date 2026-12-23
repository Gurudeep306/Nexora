## Intuition
This is climbing stairs where some cells of the table are forced to 0. A broken step cannot be stood on, so no route ends there: `ways[i] = 0`. Routes to other steps still come from i − 1 or i − 2, and a 0 there simply adds nothing.

## Approach
Mark broken steps. `ways[0] = 1`. For i = 1 … n: if i is broken, `ways[i] = 0`; else `ways[i] = ways[i − 1] + ways[i − 2]` (the second only when i ≥ 2). Print `ways[n]` mod $10^9 + 7$.

Example n = 6, broken {3}: 1, 1, 2, 0, 2, 2, 4.

## Why it works
A route avoids broken steps exactly when every step it stands on is whole. Setting broken cells to 0 removes every route through them, and the sum over the last move still counts the rest once each.

## Complexity
$O(n)$ time, $O(n)$ memory for the marks.

## Pitfalls
- Two broken steps in a row make every later cell 0: the table handles it, no special case needed.
- The second line may be empty when m = 0; read numbers, not lines.
