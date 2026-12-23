## Intuition
Checking all n · m pairs is too slow. After sorting both arrays, the closest partner of A[i] in B is next to where A[i] would be inserted, and a merge walk visits exactly those neighbours.

## Approach
Sort A and B. i = j = 0, best = ∞. While both are in range: best = min(best, |A[i] − B[j]|); then advance the pointer with the smaller value (if A[i] < B[j], i += 1, else j += 1).

For A = 1 3 15 11 2 and B = 23 127 235 19 8: sorted 1 2 3 11 15 and 8 19 23 127 235. The walk compares 11 with 8 (difference 3) and later 15 with 19 (difference 4); the best is 3.

## Why it works
If A[i] < B[j], every later B value is ≥ B[j], so |A[i] − B[j′]| ≥ |A[i] − B[j]| for all j′ ≥ j: A[i] has already met its best remaining partner, and dropping it loses nothing. The case A[i] ≥ B[j] is symmetric.

## Complexity
O(n log n + m log m) for the sorts, then O(n + m) for the walk.

## Pitfalls
- Values span −10⁹ to 10⁹, so a difference reaches 2·10⁹: 64-bit in C++, Java and C.
- Advancing the larger value instead skips the pairs that matter.
