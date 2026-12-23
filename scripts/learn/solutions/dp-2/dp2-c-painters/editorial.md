## Intuition
The boards are painted in blocks from left to right, so the last painter takes some final block i + 1 … j. The other p − 1 painters share the first i boards, as well as they can. The time is set by the slowest painter: the larger of their best time and this last block.

## Approach
Prefix sums `pre`. `best[1][j] = pre[j]`. For p = 2 … k:
`best[p][j] = min over i ≤ j of max(best[p − 1][i], pre[j] − pre[i])` (i = j means the last painter paints nothing).
Keep one row per p. Scanning i downward, the block only grows, so stop once it reaches the current best. Print `best[k][n]`.

10 20 30 40 with 2 painters: 10 20 30 | 40, time 60.

## Why it works
Any assignment of blocks has a last block; the rest is an assignment of the first i boards to p − 1 painters, and using the best such assignment never hurts the maximum. Trying every i covers every possible last block.

## Complexity
$O(k \cdot n^2)$ time, $O(n)$ memory. Another solution binary-searches the time T and checks greedily whether k painters suffice: $O(n \log \Sigma a)$.

## Pitfalls
- Minimise the **largest** block, not the sum: combine with max, then min over i.
- More painters than boards is allowed: extra painters paint nothing.
