## Intuition
The best subarray of a range lies entirely in its left half, entirely in its right half, or crosses the middle. A crossing one is a best suffix of the left half plus a best prefix of the right half. So each node stores four numbers: total, best prefix, best suffix and best subarray, and two nodes merge in O(1).

## Approach
1. Leaf x: (sum x, pre x, suf x, best x).
2. merge(L, R): sum = L.sum + R.sum; pre = max(L.pre, L.sum + R.pre); suf = max(R.suf, R.sum + L.suf); best = max(L.best, R.best, L.suf + R.pre).
3. Point set: change the leaf, re-merge its ancestors. Query l r: merge the covering nodes **in left-to-right order** (recurse only into children that overlap, so no identity is needed). Print best.

For `2 −3 4 −1 2 1 −5 3`, the root's best is 6 (4 − 1 + 2 + 1), which crosses the middle: left suffix 3 plus right prefix 3.

## Why it works
pre: a prefix of the union is a prefix of L, or all of L followed by a prefix of R. suf is symmetric. best: a subarray of the union is inside L, inside R, or a suffix of L joined to a prefix of R. Each case is covered by the stored maximums, so merge is exact; it is associative, so the segment tree may split a range anywhere.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- Order matters: merge(L, R) ≠ merge(R, L). A bottom-up query must keep a left result and a right result.
- The subarray is non-empty, so a range of negatives answers its largest value, not 0.
- Values reach 2·10¹⁴ in sums: 64 bits.
