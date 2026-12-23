## Intuition
If a stretch is calm, every shorter stretch inside it is calm too. So use two pointers: grow the right end, and while the stretch is not calm, move the left end. Each check "max − min ≤ k" on the current window is one O(1) sparse-table query.

## Approach
1. Build sparse tables for maximum and minimum.
2. l = 0. For r = 0 … n − 1: while spread(l, r) > k, l += 1. Then best = max(best, r − l + 1).
3. spread(l, r) = range max − range min, from the tables.

For `8 2 4 7 5 6 1` and k = 3: at r = 5 the window 4 7 5 6 has spread 3 and length 4, the best.

## Why it works
For a fixed r, the calm windows ending at r are exactly those starting at or after some smallest l(r), and l(r) never decreases as r grows (a window calm at r + 1 is calm at r after removing its last element). So the left pointer only moves forward and finds l(r) for every r.

## Complexity
O(n log n) to build and O(n) for the two pointers (each pointer moves at most n times). Two monotonic deques would give O(n) overall; the sparse table keeps each check a plain query.

## Pitfalls
- A single value is always calm (spread 0), so the answer is at least 1.
- Spreads reach 10⁹; that still fits in a 32-bit signed int, but sums would not.
