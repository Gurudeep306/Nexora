## Intuition
Look at the last throw: it showed some face f from 1 to 6, and the throws before it add up to i − f. Different last faces give different sequences, so `ways[i] = ways[i − 1] + … + ways[i − 6]`.

## Approach
`ways[0] = 1`. For i = 1 … n add up `ways[i − f]` for f = 1 … 6 with f ≤ i, mod $10^9 + 7$.

n = 3: ways = 1, 1, 2, 4.

## Why it works
Every ordered sequence with total i has one last throw; removing it leaves a sequence with total i − f, and every such sequence can be extended by f. So the split by the last face is exact. This is the stairs problem with steps 1 … 6.

## Complexity
$O(6n)$ time, $O(n)$ memory (6 values would be enough).

## Pitfalls
- Order matters here (1 + 2 and 2 + 1 differ), so the loop over faces is inside the loop over totals.
- Reduce modulo $10^9 + 7$ after the additions.
