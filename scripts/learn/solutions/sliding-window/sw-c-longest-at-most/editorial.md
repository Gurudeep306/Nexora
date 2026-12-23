## Intuition
With non-negative values, adding a value never lowers the sum and removing one never raises it. So if a window is too big, every window that contains it is too big too: move the left end until the sum fits again, then the window is the longest valid one ending at r.

## Approach
l = 0, s = 0, best = 0. For each r: s += a[r]; while s > S: s −= a[l], l += 1; best = max(best, r − l + 1).

For 3 1 2 1 4 1 1 with S = 5: the best window is 1 2 1 (sum 4, length 3); 4 1 also fits but is shorter.

## Why it works
For each r, the loop leaves l at the smallest start with sum(a[l..r]) ≤ S: any earlier start includes the removed values and has a sum at least as big, which was > S. So r − l + 1 is the longest valid window ending at r, and the best over all r is the answer. l never moves back, so the total work is O(n).

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- If a single value is larger than S, the loop moves l past r and the window is empty: r − l + 1 = 0, which is correct.
- S reaches 10¹⁵ and sums 2·10¹⁴: 64-bit integers.
