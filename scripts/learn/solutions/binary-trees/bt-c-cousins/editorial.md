## Intuition
Cousins need two facts about each node: its depth and its parent. One walk from the root records both for every node.

## Approach
1. Walk the tree (BFS or DFS) from the root, setting `parent[child] = x` and `depth[child] = depth[x] + 1`.
2. Find the nodes holding x and y (values are distinct, so scan once).
3. Print YES when their depths are equal and their parents differ.

On the sample with x = 5, y = 4: both are at depth 2, with parents 3 and 2, so YES. For `2 3` in `1 2 3`, they share parent 1: siblings, not cousins.

## Why it works
The walk visits each node once from its parent, so `parent` and `depth` are exact. The definition of cousins is exactly those two comparisons.

## Complexity
O(n) time and memory.

## Pitfalls
- Siblings are on the same level but are **not** cousins.
- The root has no parent; if x or y is the root, the answer is NO (nothing else is on level 1).
