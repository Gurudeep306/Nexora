## Intuition
Building a new array of the non-zeros and then the zeros is easy but uses O(n) memory. In place, think of a **write pointer**: everything before it is the non-zero values, in order, already placed.

## Approach
1. `w = 0`. For each value x from left to right: if x ≠ 0, write it at a[w] and move w forward.
2. Fill a[w..n−1] with zeros.

Example: `0 3 0 5 7 0 2` → the non-zeros land as `3 5 7 2`, then three zeros.

## Why it works
Invariant: a[0..w−1] holds exactly the non-zero values seen so far, in their original order. Writing never overwrites an unread value, because w never passes the read position. After the scan, the first w slots are all the non-zeros in order and the rest must be zeros.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Swapping a[w] and a[i] also works, but copying then filling is simpler and does fewer writes.
- Keep negative values: the test is "≠ 0", not "> 0".
