## Intuition
The total after n days is n(n + 1)/2, and it only grows. So the question "have I climbed at least s steps after n days?" is no, no, …, no, yes, yes, … as n grows. We want the first yes, which is the first-true template.

## Approach
Search n in [0, 2·10⁹] (2·10⁹ days give about 2·10¹⁸ steps, more than any s). While lo < hi: mid = lo + (hi − lo) / 2; if mid(mid + 1)/2 ≥ s then hi = mid, else lo = mid + 1. Print lo.

For s = 7: totals are 1, 3, 6, 10, so the answer is 4.

## Why it works
Invariant: the first good day is in [lo, hi]. A good mid keeps it (the first good day is mid or earlier); a bad mid and every day before it are bad, so the answer is after mid. The range shrinks each step and ends on the first good day.

## Complexity
O(log 2·10⁹) ≈ 31 steps per query, O(1) memory.

## Pitfalls
- mid(mid + 1)/2 reaches 2·10¹⁸: use 64-bit integers, and BigInt in JavaScript, where doubles lose precision above 2⁵³.
- Solving the quadratic with sqrt in floating point can be off by one for large s.
