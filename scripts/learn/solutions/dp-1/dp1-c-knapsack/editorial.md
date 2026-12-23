## Intuition
Greedy by worth per kilogram fails because items cannot be cut. Instead, decide item by item. Let `best[c]` be the largest worth that fits in capacity c using the items seen so far. A new item (w, v) either stays out (`best[c]` unchanged) or goes in, leaving capacity c − w for the earlier items: `best[c − w] + v`.

## Approach
`best[0..W] = 0`. For each item: for c from W **down** to w, `best[c] = max(best[c], best[c − w] + v)`. Print `best[W]`.

Weights 3 4 5, worths 30 50 60, W = 8: the answer 90 takes the items of weight 3 and 5.

## Why it works
In the 2D view, `best[i][c] = max(best[i − 1][c], best[i − 1][c − w] + v)`: the best set either skips item i or contains it, and then the rest is a best set of the earlier items for the remaining capacity. Going downward in one row, `best[c − w]` has not been updated for this item yet, so it still means `best[i − 1][c − w]`: the item is used at most once.

## Complexity
$O(n \cdot W)$ time, $O(W)$ memory: $10^7$ steps here.

## Pitfalls
- Looping c upward lets an item be added many times (that is the unbounded knapsack).
- Worths add up to $10^{11}$: use 64-bit integers.
- The time depends on the number W, not its length: with W = $10^9$ this table is impossible (see the next problem).
