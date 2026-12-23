## Intuition
Look at the last move. To stand on step i you came either from step i − 1 (a 1-step) or from step i − 2 (a 2-step). These two groups of routes never overlap, so `ways[i] = ways[i − 1] + ways[i − 2]`.

## Approach
`ways[0] = 1` (the empty route), `ways[1] = 1`. Fill upwards; only the last two values are needed. Print `ways[n]` mod $10^9 + 7$.

For n = 5: 1, 1, 2, 3, 5, 8.

## Why it works
Every route to i ends with exactly one last move, so splitting by it counts each route once. Removing that move leaves a route to i − 1 or i − 2, and every such route can be extended. So the count is the sum, and filling in increasing order means both inputs are ready.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- `ways[0] = 1`, not 0: there is one way to be at the bottom (do nothing). It makes `ways[2] = 2` come out right.
- Recursion without a memo is exponential; with a memo it may overflow the stack for n = $10^6$.
