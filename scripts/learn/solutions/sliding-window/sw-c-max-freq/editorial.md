## Intuition
Increments only raise values, so the values you make equal should be raised to the largest of them, and the cheapest ones to raise are the values just below it. After sorting, the chosen group is a window a[l..r] raised to a[r], costing a[r] · (r − l + 1) − sum(a[l..r]).

## Approach
Sort. Slide r from left to right with a running sum of the window. While a[r] · len − sum > k, drop a[l]. The answer is the longest window seen.

For 1 4 8 13 with k = 5: the window 4 8 costs 8 · 2 − 12 = 4 ≤ 5, and 8 13 costs 5, so 2 equal values is the best.

## Why it works
For a fixed target a[r], raising the closest smaller values is never worse than raising farther ones, so the best group ending at r is a window of the sorted array. As r grows, a[r] grows, so the cost of a fixed l only goes up: if a window is too expensive, extending it to the right keeps it too expensive, and l never needs to move back.

## Complexity
O(n log n) for the sort, O(n) for the window.

## Pitfalls
- a[r] · len reaches 10⁵ · 2·10⁵ = 2·10¹⁰: use 64-bit arithmetic.
- Without sorting, the window idea does not apply.
