## Intuition
The balloon that ends first must be hit by some arrow, somewhere inside it. Shooting at its very end is the best spot: any balloon hit further left would also be hit there, and more balloons may start before that end.

## Approach
Sort by end. Keep point = the position of the last arrow (none yet). For each balloon [s, e]: if s ≤ point, the last arrow already pops it. Otherwise shoot a new arrow at e and count it.

For [10, 16], [2, 8], [1, 6], [7, 12]: sorted by end [1, 6], [2, 8], [7, 12], [10, 16]. Arrow at 6 pops [1, 6] and [2, 8]; [7, 12] starts after 6, so arrow at 12, which also pops [10, 16]. Two arrows.

## Why it works
When a new arrow is needed, the current balloon b is the one ending first among those not yet popped. Any solution needs an arrow inside b. Moving that arrow right to b's end keeps every balloon it popped popped: each such balloon starts at or before the arrow and ends at or after b's end, because it ends no earlier than b. So the greedy uses no more arrows than any solution.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- Both ends count: a balloon starting exactly at the arrow is popped, so test s ≤ point.
- Start point below every coordinate (−1 works since s ≥ 0).
- Sorting by start breaks on [1, 100], [2, 3], [4, 5].
