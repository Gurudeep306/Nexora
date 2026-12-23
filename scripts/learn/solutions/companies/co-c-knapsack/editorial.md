## Intuition
`best[c]` = the largest value that fits in capacity c using the items seen so far. Adding an item (w, v): for each capacity, either skip it or take it, which leaves c − w for the earlier items.

## Approach
`best[0..W] = 0`. For each item, for c from W down to w: `best[c] = max(best[c], best[c − w] + v)`. Print best[W].

Example: items (1, 15), (3, 20), (4, 30), W = 4 → take the first two: 35.

## Why it works
Going downwards, `best[c − w]` still holds the value without this item, so each item is used at most once. Every subset is considered through these take-or-skip choices.

## Complexity
O(n · W) time (2·10⁶ here), O(W) memory.

## Pitfalls
- Going upwards lets an item be taken many times: that is the unbounded knapsack.
- Values add to 10¹¹: use 64-bit.
- Greedy by value per weight fails: items (3, 5), (2, 3), (2, 3) with W = 4 take (3, 5) first (best ratio, 5/3) and miss 3 + 3 = 6.
