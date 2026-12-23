## Intuition
The altitude after i stretches is the running total P[i], with P[0] = 0 for the start. The highest point is the largest prefix sum.

## Approach
Keep `alt = 0` and `best = 0`. For each change, `alt += a[i]`, `best = max(best, alt)`. Print `best`.

For −5 1 5 0 −7: altitudes 0, −5, −4, 1, 1, −6: highest 1.

## Why it works
Every altitude ever reached is one of P[0], …, P[n], and the loop compares all of them. Starting `best` at 0 counts the start.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Starting `best` at the first altitude instead of 0 misses the start when every change is negative.
- 64-bit totals.
