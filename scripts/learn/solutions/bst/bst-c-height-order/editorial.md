## Intuition
A node's level is one more than its parent's, and the parent is the node the insertion walk stopped at. So the depth of every key is known the moment it is inserted, and the level counts follow.

## Approach
1. Give the root depth 1.
2. While building, when key i is hung under node p, set `depth[i] = depth[p] + 1`.
3. The height is the largest depth; count how many nodes have each depth 1 … h.

`4 2 6 1 3 5 7` builds a perfect tree: height 3, levels 1 2 4. `1 … 7` in increasing order builds a chain: height 7, every level holds one node.

## Why it works
In a tree built by insertion, nodes never move, so the depth fixed at insertion time stays correct. Every node lies on exactly one level, so the counts add up to n.

## Complexity
O(n·h) to build, O(n) to count. Memory O(n).

## Pitfalls
- Height counts nodes here, so a single key has height 1.
- The same keys in a different order give a different height: do not sort.
