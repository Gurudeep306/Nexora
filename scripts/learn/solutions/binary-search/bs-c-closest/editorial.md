## Intuition
The closest value to x is either the last value below x or the first value at or above it: nothing further away can be closer. Lower bound finds the second, and the first is just before it.

## Approach
For each query, L = lower_bound(x). The candidates are a[L − 1] (if L > 0) and a[L] (if L < n). Take the one with the smaller distance |value − x|; on a tie take a[L − 1], which is the smaller value.

For 1 4 4 9 15 and x = 7: L = 3, candidates 4 (distance 3) and 9 (distance 2), so 9. For x = 20: L = 5, only 15 remains.

## Why it works
Values before L − 1 are ≤ a[L − 1] < x, so they are at least as far from x as a[L − 1]. Values after L are ≥ a[L] ≥ x, so they are at least as far as a[L]. Comparing the two neighbours therefore finds the closest value; checking a[L − 1] first and replacing it only when a[L] is strictly closer gives the smaller one on ties.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Handle L = 0 and L = n: one neighbour is missing.
- Distances can reach 2·10⁹: use 64-bit arithmetic in C, C++ and Java.
- Ties go to the smaller value, so prefer a[L − 1] when the distances are equal.
