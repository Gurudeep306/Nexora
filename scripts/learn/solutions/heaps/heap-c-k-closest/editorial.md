## Intuition
"The k closest" means the k *smallest* distances, so keep a **max**-heap of size k: its root is the farthest point kept, the one a closer newcomer replaces. Compare squared distances, which are integers and order the same way as real distances.

## Approach
1. Order points by key (x² + y², x, y).
2. For each point: push it into a max-heap by key; if the size exceeds k, pop the root (the largest key).
3. Pop all, reverse, print.

For `(1,3) (−2,2) (5,−1) (0,1) (2,−2)` and k = 3, the squared distances are 10, 8, 26, 1, 8: keep (0,1), (−2,2), (2,−2), in that order.

## Why it works
Top-k with the order reversed: the heap always holds the k smallest keys seen, and its root is the k-th smallest. The full key makes ties unique.

## Complexity
O(n log k) time, O(k) memory.

## Pitfalls
- x² + y² reaches 2·10¹²: use 64-bit integers (in JavaScript it is still below 2⁵³).
- Do not take square roots: floating point can tie or misorder close values.
- The ties (smaller x, then smaller y) must be part of the heap order, or the wrong one of two equally close points may be evicted.
