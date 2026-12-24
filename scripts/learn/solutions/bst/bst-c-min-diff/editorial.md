## Intuition
In sorted order, the closest two keys are always neighbours: anything between two keys would be closer to each of them. Inorder gives sorted order for free, so compare each key only with the one visited just before it.

## Approach
1. Walk the tree in inorder.
2. Keep the previous key; for each new key, update the answer with `key − previous`.

Sample: inorder `20 30 40 45 50 60 70 80`, the smallest neighbour gap is 45 − 40 = 5.

## Why it works
If a < b < c in sorted order, then c − a = (c − b) + (b − a) is larger than either gap, so the minimum difference over all pairs is attained by some neighbouring pair, and the scan checks all of them.

## Complexity
O(n·h) to build, O(n) for the walk.

## Pitfalls
- Comparing only a node with its children misses pairs like 40 and 45 when they are far apart in the tree.
- The gap can be up to 2·10⁹: use 64-bit integers.
