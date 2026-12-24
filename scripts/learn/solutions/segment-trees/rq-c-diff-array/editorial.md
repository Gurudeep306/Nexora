## Intuition
Prefix sums turn a range into two points; the difference array runs that backwards. Adding x to a[l … r] changes the differences between neighbours at only two places: it jumps up by x at l and back down by x after r.

## Approach
1. Keep d[1 … n + 1], all zero.
2. For each update l r x: d[l] += x and d[r + 1] −= x.
3. At the end, walk i = 1 … n keeping a running total of d; a[i] + total is the final value.

In the sample, d = 2 1 0 −3 0 −1 after the three updates; the running totals 2 3 3 0 1 give the final array.

## Why it works
The running total at i is the sum of d[1 … i], which includes +x for every update with l ≤ i and −x for every update with r + 1 ≤ i. So it is exactly the total added by updates whose range contains i.

## Complexity
O(n + q) time and O(n) memory, instead of O(n · q) for adding each range directly.

## Pitfalls
- d needs n + 2 slots so d[r + 1] exists for r = n.
- Totals reach 2·10⁵ × 10⁹ plus a[i]: use 64-bit integers.
