## Intuition
The tails method still works; only the rule for equal values changes. A value equal to a tail may now **extend** that run, so x should replace the first tail that is strictly **greater** than x, not the first that is greater or equal.

## Approach
For each x: p = first position with `tails[p] > x` (upper bound). Append x if p is the end, otherwise set `tails[p] = x`. Print the length of tails.

3 3 1 2 2 2 → [3] → [3 3] → [1 3] → [1 2] → [1 2 2] → [1 2 2 2]. Length 4.

## Why it works
tails[L − 1] is the smallest last value of a non-decreasing run of length L, and tails is non-decreasing. x extends every run whose last value is ≤ x; the longest such has length p, where p is the number of tails ≤ x, exactly the upper-bound position. The same argument as the strict version then applies.

## Complexity
$O(n \log n)$ time, $O(n)$ memory.

## Pitfalls
- Using lower bound here gives the strictly increasing answer: 7 7 7 7 would print 1 instead of 4.
- Mapping "non-decreasing" to "strictly increasing on (value, index) pairs" also works, but upper bound is simpler.
