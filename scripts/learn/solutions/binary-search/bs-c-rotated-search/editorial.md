## Intuition
Cut a rotated sorted list at mid and at least one half is fully sorted, because the single drop can be on only one side. For a sorted half, one range check tells whether x can be inside it. If not, x can only be in the other half.

## Approach
lo = 0, hi = n − 1. While lo ≤ hi: mid = (lo + hi) / 2; if a[mid] = x, return mid. If a[lo] ≤ a[mid], the left half is sorted: go left (hi = mid − 1) when a[lo] ≤ x < a[mid], else go right. Otherwise the right half is sorted: go right (lo = mid + 1) when a[mid] < x ≤ a[hi], else go left. Return −1 if the loop ends.

For 4 5 6 7 0 1 2 and x = 0: mid 3 (7), left half 4..7 sorted and 0 is outside, go right; mid 5 (1), left half a[4..5] = 0..1 holds 0, go left; mid 4: found.

## Why it works
Invariant: if x is present, it is in [lo, hi]. In the sorted half, the values cover exactly the range from its first to its last value, so the range test is exact. If x is not in that range it is not in that half, so it must be in the other. Each step drops at least mid.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Use a[lo] ≤ a[mid] (with ≤): when lo = mid the left half is a single sorted cell.
- The range tests exclude a[mid], which was already compared.
- This needs different values; with repeats the worst case becomes O(n).
