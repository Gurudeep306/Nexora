## Intuition
If you sell on day d, the best day to have bought is the cheapest day before d. So walk through the days once, remembering the lowest price so far, and try selling today.

## Approach
`low = ∞`, `best = 0`. For each price p: `best = max(best, p − low)`, then `low = min(low, p)`. Print `best`.

7 1 5 3 6 4: low becomes 1 on day 1; selling at 6 gives 5.

## Why it works
This is a one-state DP: `low` after day d is the best "holding" value (the smallest price paid), and `best` is the best "sold" value. Every pair (buy day < sell day) is considered when the sell day is reached, through the cheapest buy before it.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Update `low` **after** trying to sell, or you could buy and sell on the same day (harmless here, but wrong in variants).
- If prices only fall, the answer is 0: don't trade.
