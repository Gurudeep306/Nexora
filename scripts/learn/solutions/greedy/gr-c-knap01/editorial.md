## Intuition
With whole items, "best value per kilo first" can waste space: for W = 50 and items (10, 60), (20, 100), (30, 120), it takes the first two (160) and leaves 20 kilos empty, while 20 + 30 gives 220. Instead decide item by item, for every capacity: take it or leave it.

## Approach
`dp[c]` = best value with capacity c using the items seen so far, all zeros at first. For each item (w, v), for c from W down to w: `dp[c] = max(dp[c], dp[c − w] + v)`. Print `dp[W]`.

Going downwards matters: `dp[c − w]` must still describe the items before this one, so each item is used at most once.

## Why it works
Consider the last item in an optimal choice for capacity c. Either it is left out (value dp[c] from the earlier items) or taken (its value plus the best for c − w from the earlier items). The update takes the better of the two, in an order that only reads values from before this item.

## Complexity
$O(n \cdot W)$ time, $O(W)$ space.

## Pitfalls
- Looping c upwards turns this into the unlimited knapsack (an item used many times).
- Values reach 10¹¹: use 64-bit.
