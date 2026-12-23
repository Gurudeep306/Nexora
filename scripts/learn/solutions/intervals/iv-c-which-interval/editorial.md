## Intuition
The intervals are sorted and apart, so the only one that can hold x is the last interval starting at or before x. Binary search finds it; then one comparison with its end decides.

## Approach
Keep the starts in an array. For each query x, find i = (the number of starts ≤ x) − 1 with an upper bound. If i ≥ 0 and x ≤ e[i], print that interval; otherwise print −1.

For [1, 3], [5, 5], [8, 12]: x = 6 gives i = 1, the interval [5, 5], and 6 > 5, so −1. x = 12 gives i = 2 and 12 ≤ 12: print 8 12.

## Why it works
Intervals that start after x cannot contain x. Among those starting at or before x, every one before i ends before the next one starts, so before s[i] ≤ x: they cannot contain x either. Only interval i is left to check.

## Complexity
O(n) to read, O(log n) per query, O((n + q) log n) in total.

## Pitfalls
- Use an upper bound (first start > x), then step back one; a lower bound misses x equal to a start.
- Handle i = −1, when x is before the first interval.
