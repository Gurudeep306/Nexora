## Intuition
For a subtree, what the parent needs to know is whether the subtree's root is still free to be paired with it. So keep two numbers: the most pairs inside u's subtree with u left free, and the most pairs with no condition on u.

## Approach
- `free[u]` = most pairs in u's subtree with u unpaired; `any[u]` = most pairs in u's subtree.
- Children first, with `base = Σ any[c]` over u's children:
  - `free[u] = base`.
  - `any[u] = max(base, max over children c of base − any[c] + free[c] + 1)`: either u stays free, or u pairs with one child c, which must then be free.
- Answer: `any[1]`.

In the first sample, 1–2 and 3–4 are two pairs; node 5 is left over, so the answer is 2.

## Why it works
In any matching, u is matched to at most one child, and the subtrees of the other children are independent. If u is paired with c, c's own subtree must leave c free. Trying every c (or none) covers every matching, and each subtree contributes its best. A simpler greedy (pair each leaf with its parent, from the bottom up) gives the same number, but the DP shows why and extends to weighted edges.

## Complexity
$O(n)$ time and memory: each child is looked at a constant number of times.

## Pitfalls
- `any[u] − free[u]` is 0 or 1; mixing up the two arrays gives answers too large by one per node.
- Don't recurse on deep trees: use the reverse BFS order.
