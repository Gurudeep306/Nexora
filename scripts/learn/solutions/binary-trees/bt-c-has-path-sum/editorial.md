## Intuition
Walk down from the root carrying "how much is still needed". Each node spends its value. At a leaf, the path works exactly when nothing is left over.

## Approach
`has(x, rest)`:
1. `rest -= val[x]`.
2. If x is a leaf, return `rest == 0`.
3. Otherwise return `has(L[x], rest) || has(R[x], rest)` over the children that exist.

On the first sample, 5 → 4 → 11 → 2 spends exactly 22: YES.

## Why it works
`rest` at node x equals k minus the sum of the root-to-x path, by induction down the tree. A leaf with `rest == 0` is exactly a root-to-leaf path summing to k, and the search tries every leaf.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Accepting an inner node whose path sum is k: it must be a leaf (`1 2` with k = 1 is NO).
- Treating an empty child as a leaf: a node with only one child is not a leaf, so never test the missing side.
