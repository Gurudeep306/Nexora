## Intuition
The open rooms form a connected piece that contains the entrance. Inside u's subtree, such a piece either avoids u entirely or contains u, and then it is u plus, for each child, a (possibly empty) piece containing that child. That is a knapsack: each child offers "j rooms for value x", and u combines them, with the count of rooms as the weight.

## Approach
`dp[u][j]` = best value of a connected piece of j rooms in u's subtree that contains u (−∞ if impossible).
- Start `dp[u] = [−∞, v[u]]` (just u).
- Merge each child c: `new[a + b] = max(new[a + b], dp[u][a] + dp[c][b])` for a ≥ 1, b ≥ 1; `b = 0` (skip the child) keeps `dp[u][a]`. Cap sizes at k.
- Answer: `dp[1][k]`.

Children first, through the reverse BFS order.

In the first sample, room 4 is only reachable through room 2, so rooms 1, 2, 4 give 1 − 5 + 10 = 6, better than rooms 1, 2, 3 (total 0).

## Why it works
A piece containing u is u plus independent pieces in each child's subtree, each containing that child or empty. The merge tries every split of the room count between what is already merged and the new child, so after all children `dp[u][j]` covers every piece. Pieces that don't contain u never matter, because the final piece must contain the entrance.

## Complexity
Capping each table at `min(subtree size, k)` makes the total work $O(n \cdot k)$, not $O(n \cdot k^2)$: every pair of rooms is "merged" at most once, at their lowest common ancestor. For n = 1000 that is under 10⁶ steps.

## Pitfalls
- Without the size caps the merge is $O(n k^2)$, which is too slow in some languages.
- Values can be negative, so −∞ must be far below any real sum (sums reach 10¹² in size); don't use 0 as "impossible".
- Merge into a new array: updating in place reuses the same child twice.
