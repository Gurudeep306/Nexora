## Intuition
"How many of A are shorter than h?" is the number of values < h, which is lower_bound(h) once A is sorted. Sort A once and answer every student of B with one binary search.

## Approach
Sort A. For each height h of B, in order, print lower_bound(A, h).

For A = 150 160 160 172 and B = 160 140 180: 160 gives 1 (only 150 is shorter), 140 gives 0, 180 gives 4.

## Why it works
In sorted A, lower_bound(h) is the first index whose value is ≥ h, so all values before it, and only those, are strictly less than h.

## Complexity
O(n log n) to sort and O(m log n) for the answers. O(n) memory.

## Pitfalls
- Equal heights are not shorter, so use lower_bound, not upper_bound.
- Keep B in its input order; only A is sorted.
