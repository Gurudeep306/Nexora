## Intuition
Rotating right by k moves the smallest value from index 0 to index k. So the rotation amount is simply the index of the minimum, which the rotated-minimum search finds in O(log n).

## Approach
lo = 0, hi = n − 1. While lo < hi: mid = (lo + hi) / 2; if a[mid] > a[hi], lo = mid + 1, else hi = mid. Print lo.

For 15 18 2 3 6 12: mid 2 (2 ≤ 12), hi = 2; mid 1 (18 > 2), lo = 2. k = 2.

## Why it works
The search keeps the minimum's index inside [lo, hi]: a[mid] > a[hi] puts the drop after mid; otherwise a[mid..hi] is increasing and the minimum is at mid or earlier. Since all values differ, the minimum is unique and its index is k.

## Complexity
O(log n) after reading, O(1) extra memory.

## Pitfalls
- An unrotated list has k = 0; the search returns 0 because every a[mid] ≤ a[hi].
- Rotating right by k and left by n − k give the same list; this problem asks for the right rotation, the index of the minimum.
