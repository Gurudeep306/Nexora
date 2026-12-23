## Intuition
All copies of x sit in one block of a sorted list. The block starts at lower_bound(x), the first value ≥ x, and ends just before upper_bound(x), the first value > x. Two binary searches give both ends.

## Approach
For each query compute L = lower_bound(x) and R = upper_bound(x). If L < R, print L and R − 1. Otherwise x is absent: print −1 −1.

Both bounds use the same loop on [0, n): lower moves right while a[mid] < x, upper while a[mid] ≤ x. For 5 7 7 8 8 10 and x = 8: L = 3, R = 5, so 3 4.

## Why it works
Everything before L is < x and everything from L on is ≥ x; everything before R is ≤ x and everything from R on is > x. So the indices in [L, R) hold exactly the values equal to x. The block is empty exactly when L = R.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Finding one copy and then walking left and right is O(n) per query when x repeats many times.
- The last index is R − 1, not R.
