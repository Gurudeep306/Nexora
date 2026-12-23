## Intuition
Values are positive, so for a window with no repeat, longer is always better: the best window ending at r is the longest repeat-free one. Keep the window's values in a set and its running sum.

## Approach
For each r: while a[r] is already in the window, remove a[l] from the set and the sum, l += 1. Then add a[r] and record the sum.

For 4 2 4 5 6: when the second 4 enters, the first 4 leaves; the window 2 4 5 6 sums to 17.

## Why it works
After the loop, s[l..r] has no repeat and l is the smallest such start: any earlier start includes the earlier copy of a[r]. All values are positive, so the longest repeat-free window ending at r also has the largest sum among them.

## Complexity
O(n) time, O(max value) memory for a presence array.

## Pitfalls
- With negative values "longest" would no longer mean "largest sum"; here the statement guarantees positive values.
- Sums reach 2·10⁹ (at most 10⁴ distinct values of up to 10⁴): use 64-bit to be safe.
