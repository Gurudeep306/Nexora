## Intuition
Again a path bends at its highest node. At x, an arm can continue into a child only if the child has the same value. So each node reports the length of its longest downward arm of equal values, and the best path at x joins the two arms that match x.

## Approach
`arm(x)` returns the longest downward run of x's value starting at x, in edges:
1. `la = arm(L[x])`, `ra = arm(R[x])` (always recurse, so every node is examined).
2. `a = la + 1` if the left child exists and has x's value, else 0. Same for `b` on the right.
3. `best = max(best, a + b)`; return `max(a, b)`.

On `5 4 5 1 1 null 5`: at the root 5, the right arm 5 → 5 → 5 has 2 edges, the left arm 0. Answer 2.

## Why it works
A path of equal values bends at its highest node x and uses at most one equal-valued downward arm per side. The arm into a child exists only if the child matches, and then it is one edge plus the child's own arm.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Skipping the recursion into a child whose value differs: the best path may lie entirely inside that subtree.
- Counting nodes instead of edges.
