## Intuition
A Fenwick tree answers prefixes and needs subtraction to get a range, which minimum does not have. A segment tree stores the minimum of every node's range directly, so a query combines O(log n) stored minimums and an update fixes one root-to-leaf path.

## Approach
1. Build: a leaf holds a[i]; an inner node holds min(left child, right child).
2. `1 i x`: walk down to leaf i, set it to x, and recompute each node on the way back up.
3. `2 l r`: from the root, a node outside l … r gives +∞, a node inside gives its stored minimum, and a node that overlaps partly asks both children.

In the sample, after `1 2 8` the minimum of 1 … 4 changes from 3 to 5.

## Why it works
Each node's value is the minimum of its range, kept true because an update recomputes exactly the nodes whose range contains i. A query splits l … r into disjoint stored ranges, and the minimum of the whole is the minimum of the parts.

## Complexity
O(n) to build, O(log n) per operation, about 4n stored values.

## Pitfalls
- Size the array 4n, not 2n, for the recursive numbering.
- The "outside" answer must be the identity of min: larger than every possible value (here 2·10⁹ fits in 32 bits only just; a 64-bit sentinel is safer).
