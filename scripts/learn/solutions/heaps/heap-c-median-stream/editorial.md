## Intuition
Split the numbers into a smaller half and a larger half. The median depends only on the largest value of the smaller half and the smallest value of the larger half, so keep the smaller half in a max-heap and the larger half in a min-heap: both values sit on top.

## Approach
Keep `lo` (max-heap) and `hi` (min-heap), with every value in lo ≤ every value in hi and |lo| = |hi| or |hi| + 1.
1. Add x: push it into lo if lo is empty or x ≤ top(lo), else into hi.
2. Rebalance: if |lo| > |hi| + 1 move top(lo) to hi; if |hi| > |lo| move top(hi) to lo.
3. Median: top(lo) when the count is odd; otherwise s = top(lo) + top(hi), printed as s / 2, with `.5` when s is odd.

For `5 15 1 3`: medians 5, 10, 5, 4.

## Why it works
Both invariants hold after every step: the push respects the order (x goes to the side it belongs to), and moving a top across keeps it (the largest of lo is ≤ everything in hi, and vice versa). With the sizes balanced, top(lo) is the ⌈m/2⌉-th smallest and top(hi) the next one.

## Complexity
O(log n) per value, O(1) per median. O(n) memory.

## Pitfalls
- Values are non-negative here, so s / 2 with integer division is the floor; with negative values you would need care with rounding.
- s reaches 2·10⁹: beyond 32-bit int.
- Print the exact median, not a floating-point value with many digits.
