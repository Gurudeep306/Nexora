## Intuition
Same reader and writer as plain dedupe, with one change: a value may be kept if the kept part does not already end with two copies of it. In a sorted array that is a single comparison with the value two places back **in the kept part**.

## Approach
w = 0. For each value x (reading left to right): if w < 2 or x ≠ a[w − 2], write a[w] = x and w += 1. Print w and a[0..w − 1].

For 1 1 1 2 2 3: kept 1 1 (the third 1 equals a[w − 2] = 1, skipped), 2 2, 3: length 5.

## Why it works
The kept part is sorted, so if x = a[w − 2] then also a[w − 1] = x: it already holds two copies. If x ≠ a[w − 2], at most one copy of x is kept so far. Writing never overtakes the reader (w ≤ r).

## Complexity
O(n) time, O(1) extra memory. Replacing 2 by k gives "at most k copies".

## Pitfalls
- Comparing with a[r − 2] (the input) is wrong: those cells may already be overwritten.
- The first two values are always kept.
