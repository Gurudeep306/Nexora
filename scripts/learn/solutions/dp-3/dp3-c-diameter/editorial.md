## Intuition
Hang the tree from node 1. Every path has one highest node, where it turns from going up to going down. A longest path through a node u goes down into its two deepest child branches. So for each node, keep the two longest downward chains from it, and the answer is the largest sum of those two over all nodes.

## Approach
- Walk the nodes children first. For each node u, keep `a[u] ≥ b[u]`, its two longest downward chains in edges (0 if missing).
- When u is done, `best = max(best, a[u] + b[u])`, then offer `a[u] + 1` to its parent's top two.
- Answer: `best`.

In the first sample, node 2's chains are 2–4–6 (2 edges) and 2–5 (1 edge), but the best turn is at node 1: down to 6 through 2 and 4 (3 edges) and down to 8 through 3 and 7 (3 edges), so the diameter is 6.

## Why it works
The highest node of the longest path is some u, and the two halves of the path are downward chains into different child subtrees; the longest two such chains are exactly `a[u]` and `b[u]`. Taking the maximum over every u finds the path.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- The two chains must come from **different** children; keeping the top two per node does that automatically.
- n = 1 has no edges: the answer is 0.
- Don't recurse on deep trees: use the reverse BFS order.
