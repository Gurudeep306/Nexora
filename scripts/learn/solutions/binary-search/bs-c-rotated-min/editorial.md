## Intuition
A rotated sorted list is two increasing runs with one drop between them, and the minimum is right after the drop. Comparing a[mid] with the last value a[hi] tells which side of mid the drop is on.

## Approach
lo = 0, hi = n − 1. While lo < hi: mid = (lo + hi) / 2. If a[mid] > a[hi], the drop is between mid and hi, so lo = mid + 1. Otherwise a[mid..hi] is increasing, so the minimum is at mid or before it: hi = mid. Print a[lo].

For 15 18 22 27 31 3 6 9 12: mid 4 (31 > 12), lo = 5; mid 6 (6 ≤ 12), hi = 6; mid 5 (3 ≤ 6), hi = 5. The minimum is 3.

## Why it works
Invariant: the minimum is in [lo, hi]. If a[mid] > a[hi], some value between them is smaller than a[mid] and the run from mid rises, so the minimum is after mid. If a[mid] ≤ a[hi] (with different values, a[mid] < a[hi]), no drop lies between mid and hi, so nothing after mid is smaller than a[mid]. Both moves keep the minimum and shrink the range.

## Complexity
O(log n) after reading, O(1) extra memory.

## Pitfalls
- Compare with a[hi], not a[lo]: an unrotated list has a[mid] > a[lo] and would wrongly send the search right.
- Use lo < hi and hi = mid; hi = mid − 1 can skip the minimum.
