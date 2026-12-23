## Intuition
A wrapping range l > r is two ordinary ranges glued together: the tail a[l..n − 1] and the head a[0..r]. Both are prefix-sum lookups.

## Approach
Build P. For a query (l, r):
- l ≤ r: P[r + 1] − P[l];
- l > r: (P[n] − P[l]) + P[r + 1].

For 1 2 3 4 5: (1, 3) → 9; (3, 1) → 4 + 5 + 1 + 2 = 12; (4, 0) → 5 + 1 = 6.

## Why it works
Walking clockwise from l to r passes exactly the indices listed above, and each piece is a contiguous range of the line array.

## Complexity
O(n + q) time, O(n) memory.

## Pitfalls
- l = r is a single element, not the whole ring.
- An equivalent form for l > r is total − sum(r + 1 .. l − 1); both are fine.
