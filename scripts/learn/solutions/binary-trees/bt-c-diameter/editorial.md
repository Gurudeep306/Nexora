## Intuition
Every path has one highest node, where it bends. A longest path bending at x goes down the left side as far as possible and down the right side as far as possible: that is `height(left) + height(right)` edges. Try every node as the bend, in the same pass that computes heights.

## Approach
`h(x)` returns the height in nodes (empty → 0) and, on the way, updates a global `best`:
1. `a = h(L[x])`, `b = h(R[x])`.
2. `best = max(best, a + b)` — the longest path bending at x, in edges.
3. Return `1 + max(a, b)`.

On `1 2 3 4 5`: at node 1, a = 2 and b = 1, so best = 3 (the path 4 → 2 → 1 → 3).

## Why it works
A path bending at x uses at most one downward arm on each side; the longest arm into the left subtree has `height(left)` edges counting the edge from x. So `a + b` is the best path bending at x, and every path bends somewhere.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Answering `h(L[root]) + h(R[root])`: the longest path may not pass through the root (sample 2).
- Mixing node and edge counts: heights in nodes add up to the path length in edges exactly.
