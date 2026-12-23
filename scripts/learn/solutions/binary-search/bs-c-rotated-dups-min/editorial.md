## Intuition
The usual rotated-minimum search compares a[mid] with a[hi]. With repeats there is a third case, a[mid] = a[hi], where the drop could be on either side (3 1 3 3 3 versus 3 3 3 1 3). The safe move is to drop just hi: it equals a[mid], so the minimum value is still in range.

## Approach
lo = 0, hi = n − 1. While lo < hi: mid = (lo + hi) / 2. If a[mid] > a[hi], lo = mid + 1. If a[mid] < a[hi], hi = mid. If they are equal, hi = hi − 1. Print a[lo].

For 2 2 2 0 1: mid 2 (2 > 1), lo = 3; mid 3 (0 < 1), hi = 3. The minimum is 0.

## Why it works
The first two cases are the same as without repeats. In the equal case, removing index hi cannot lose the minimum value: if a[hi] is the minimum, a[mid] holds the same value and mid < hi stays in range. The range shrinks by at least one each step.

## Complexity
O(log n) on most inputs, O(n) in the worst case (all values equal except one). No comparison-based method beats O(n) here in the worst case. O(1) extra memory.

## Pitfalls
- Moving lo or hi by half in the equal case can skip the minimum.
- This returns the minimum value; its index may not be the rotation point when values repeat.
