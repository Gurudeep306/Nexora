## Intuition
A common slot must lie inside one free interval of each person, so it lies inside one of their common parts. Walk the common parts in time order with two pointers, and stop at the first one that is long enough.

## Approach
Keep i and j at the fronts of the two lists. The common part is [lo, hi) with lo = max of the starts and hi = min of the ends. If hi − lo ≥ d, print lo and lo + d. Otherwise move the pointer whose interval ends first. If a list runs out, print −1.

For d = 8, A = [10, 50), [60, 120), [140, 210) and B = [0, 15), [60, 70): [10, 50) and [0, 15) share [10, 15), only 5 long; B moves. [10, 50) and [60, 70) share nothing; A moves. [60, 120) and [60, 70) share [60, 70), 10 ≥ 8: print 60 68.

## Why it works
Common parts come out in increasing order of time, as in "Intersection of two lists", and every common part is visited. The earliest valid t must be the start of a common part: if t were later than lo in a long-enough part [lo, hi), then lo itself would also work and be earlier. So the first long-enough part gives the answer at its start.

## Complexity
O(n + m) time.

## Pitfalls
- Half-open free times: [lo, hi) holds a slot of length d exactly when hi − lo ≥ d.
- The answer is the start of the first long enough common part, not of the longest one.
