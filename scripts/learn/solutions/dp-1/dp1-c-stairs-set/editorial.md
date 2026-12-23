## Intuition
Same idea as climbing stairs, with more possible last moves. The last move into step i was some s from S, coming from step i − s. Different last moves give different routes, so add them up.

## Approach
`ways[0] = 1`. For i = 1 … n: `ways[i] = Σ ways[i − s]` over s in S with s ≤ i, mod $10^9 + 7$. Print `ways[n]`.

Example S = {1, 2, 3}, n = 4: 1, 1, 2, 4, 7.

## Why it works
Each ordered route to i has exactly one last move s, and the rest is an ordered route to i − s. This is a one-to-one split, so the count is the sum. Filling i upward means every `ways[i − s]` is already final.

## Complexity
$O(n \cdot k)$ time, $O(n)$ memory (only the last max(S) values are needed, but n + 1 cells are fine here).

## Pitfalls
- Skip step sizes bigger than i.
- Steps of size 2 and 4 only can never reach an odd n: the answer is then 0, which the table gives naturally.
