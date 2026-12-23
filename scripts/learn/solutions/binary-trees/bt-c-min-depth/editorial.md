## Intuition
BFS reaches levels in order, so the first level that contains a leaf is the answer. You can stop there, without looking at the deeper (possibly huge) part of the tree.

## Approach
Run the level-by-level BFS. On level k, if any node has no children, print k and stop.

On `2 null 3 null 4 null 5` the only leaf is 5, on level 4, so the answer is 4, not 1: the root has a child, so it is not a leaf.

## Why it works
Levels are visited in increasing depth, so the first level with a leaf holds the shallowest leaf. A leaf always exists in a finite tree, so the loop stops.

## Complexity
O(n) time in the worst case, often much less because the search stops early. O(width) memory.

## Pitfalls
- The recursive `1 + min(left, right)` is wrong when one child is missing: it returns 1 for a root with only a right child. Use the non-empty side in that case.
- Counting edges instead of nodes.
