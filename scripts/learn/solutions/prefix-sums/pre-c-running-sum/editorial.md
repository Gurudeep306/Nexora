## Intuition
Each running total is the previous total plus one value, so there is no need to add from the start each time.

## Approach
Keep `run = 0`. For each value, `run += a[i]` and print `run`.

For 3 1 4 1 5: totals 3, 4, 8, 9, 14.

## Why it works
After step i, `run` equals a[0] + … + a[i] (true for i = 0, and each step adds exactly the next value). So every printed number is the required total.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Totals reach 2·10¹⁴: use 64-bit integers (`long long`, `long`).
- Re-adding the prefix for every i is O(n²): too slow for n = 2·10⁵.
