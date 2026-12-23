## Intuition
Compare a[mid] with its right neighbour. If the next value is bigger, mid is on the rising slope and the peak is to its right. If it is smaller, mid is on the falling slope or is the peak itself.

## Approach
lo = 0, hi = n − 1. While lo < hi: mid = (lo + hi) / 2; if a[mid] < a[mid + 1], lo = mid + 1, else hi = mid. Print lo.

For 1 3 8 12 4 2: mid 2 (8 < 12), lo = 3; mid 4 (4 > 2), hi = 4; mid 3 (12 > 4), hi = 3. The peak is at 3.

## Why it works
"a[i] > a[i + 1]" is false on the rising side and true from the peak on, so the peak is the first index where it is true: the first-true template. mid < hi always holds, so mid + 1 is a valid index.

## Complexity
O(log n) after reading, O(1) extra memory.

## Pitfalls
- Comparing a[mid] with a[mid − 1] instead also works but needs mid to round up; mixing the two loops forever.
- The same loop finds some peak in any list whose neighbours differ, not only mountains.
