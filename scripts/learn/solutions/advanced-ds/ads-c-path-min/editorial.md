## Intuition
The LCA walk already visits the whole route u → lca → v in O(log n) jumps. If every jump also knew the weakest bridge it crosses, collecting the minimum along the walk would answer the question.

## Approach
1. Store each island’s bridge strength at the island itself: `mn[0][v] = s_v` (the bridge from v to its parent). The harbour has no bridge, so it gets +∞.
2. Build two tables together: `up[b][v]` (2ᵇ levels up) and `mn[b][v] = min(mn[b−1][v], mn[b−1][ up[b−1][v] ])`, the weakest bridge on that jump.
3. For (u, v): lift the deeper node to the other's depth, taking the minimum of `mn` over every jump. If they meet, done.
4. Otherwise jump both from the biggest row down while they stay apart, again taking `mn[b][u]` and `mn[b][v]`.
5. Finally both sit just below the LCA: add their own bridges `mn[0][u]` and `mn[0][v]`.

Sample (4, 6): 4 → 2 → 1 and 6 → 3 → 1 cross the bridges 6, 8, 2, 4. The weakest is 2.

## Why it works
A jump of 2ᵇ from v crosses the jumps of 2ᵇ⁻¹ from v and then from up[b−1][v], so its minimum is the smaller of their minimums. The walk crosses each bridge of the route exactly once (two pieces that meet just below the LCA plus the two final bridges), and minimum does not care about order.

## Complexity
O(n log n) time and memory to build; O(log n) per question.

## Pitfalls
- Do not forget the two final bridges into the LCA in step 5.
- When the lifted node becomes v itself, do not add step 5: there are no more bridges.
- The harbour's +∞ must never be read as an answer: since u ≠ v, the route always has a bridge.
