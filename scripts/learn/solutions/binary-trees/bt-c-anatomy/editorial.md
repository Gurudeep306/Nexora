## Intuition
Every node is either a leaf (no children) or an inner node, so one look at each node's two child links sorts it. The height is "1 + the taller child", the recursive recipe from the lesson.

## Approach
1. Count leaves: nodes with `L[i] == 0` and `R[i] == 0`. Inner nodes are the other `n − leaves`.
2. Height: `h(x) = 0` for no node, otherwise `1 + max(h(L[x]), h(R[x]))`. Call it on the root.

For the sample tree (root 8), the leaves are 1, 4, 7 and 13, the five others are inner, and the longest path 8 → 3 → 6 → 4 has 4 nodes.

## Why it works
A node with no child links is a leaf by definition, so the count is exact. The height recursion is correct by induction on the subtree: the longest downward path from x is x itself followed by the longest path from one of its children.

## Complexity
O(n) time: each node is looked at once in the count and once in the recursion. O(h) stack for the recursion (h ≤ 1000 here).

## Pitfalls
- Counting a node with one child as a leaf: both links must be empty.
- Height in edges vs nodes: this problem counts nodes, so a single node has height 1.
