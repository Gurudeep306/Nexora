## Intuition
Search on the answer's value, not its position. For a guess v, count how many grid values are ≤ v: walk from the bottom-left corner, which takes O(n) because the rows and columns are sorted. The k-th smallest is the smallest v whose count reaches k.

## Approach
`lo` = smallest value, `hi` = largest. While lo < hi: mid = ⌊(lo + hi)/2⌋; if `count(mid) ≥ k`, hi = mid, else lo = mid + 1. `count(v)`: start at the bottom-left; if the value ≤ v, the whole column above it counts (add i + 1) and move right; else move up.

## Why it works
count(v) never decreases as v grows, so binary search finds the first v with count ≥ k. That v is a value in the grid: any smaller number has a smaller count.

## Complexity
O(n log(range)) time, about 31 · 2n steps, O(1) extra memory beyond the grid.

## Pitfalls
- With negative values, `(lo + hi) / 2` must round down (floor), or the search can loop. In C/C++/Java use `lo + (hi − lo) / 2`.
- A heap of size k also works but is O(k log n), up to 9·10⁴ · 17 here: fine, but not what the round expects.
