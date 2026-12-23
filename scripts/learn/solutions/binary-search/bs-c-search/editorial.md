## Intuition
The list is sorted, so one comparison with the middle value tells which half can hold x. Every comparison throws away half of what is left, so a query costs about log₂ n steps instead of n.

## Approach
For each query keep lo = 0 and hi = n − 1, the cells that can still hold x. While lo ≤ hi, take mid = lo + (hi − lo) / 2. If a[mid] = x, print mid. If a[mid] < x, x can only be right of mid: lo = mid + 1. Otherwise hi = mid − 1. If the loop ends, print −1.

For 2 5 8 12 16 23 38 56 72 91 and x = 23: mid 4 (16 < 23), lo = 5; mid 7 (56 > 23), hi = 6; mid 5 is 23.

## Why it works
Invariant: if x is in the list, its index is in [lo, hi]. When a[mid] < x, every value at or left of mid is < x because the list is sorted, so dropping them keeps the invariant. The same holds on the other side. The range shrinks every step, and when it is empty x cannot be present.

## Complexity
O(log n) per query, O((n + q)) to read the input. O(1) extra memory.

## Pitfalls
- Use lo ≤ hi, not lo < hi: a range with one cell must still be checked.
- lo + (hi − lo) / 2 avoids overflow in languages with fixed-size ints.
- A linear scan per query is 4·10¹⁰ steps in the worst case: too slow.
