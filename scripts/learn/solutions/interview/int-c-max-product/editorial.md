## Intuition
Kadane for sums keeps only the best run ending here. For products that is not enough: a very **negative** product can become the best one after one more negative value. So keep two values for the runs ending at i: the largest product and the smallest (most negative) product.

## Approach
`hi = lo = best = a[0]`. For each next x, the candidates for runs ending here are x alone, hi·x and lo·x:
`hi' = max(x, hi·x, lo·x)`, `lo' = min(x, hi·x, lo·x)`, then `best = max(best, hi')`.

Example: `-2 3 -4`: hi/lo go (−2, −2) → (3, −6) → (24, −12): the answer is 24, which a sum-style Kadane misses.

## Why it works
A run ending at i is x alone or a run ending at i − 1 times x. Multiplying by x preserves order if x ≥ 0 and reverses it if x < 0, so the extreme products ending at i always come from the extreme products ending at i − 1 (or x alone). Tracking both extremes therefore never loses the optimum. A zero makes both candidates 0 and the next value restarts fresh.

## Complexity
O(n) time, O(1) memory. (With n ≤ 18, trying every run is also fine; the point is the edge cases.)

## Pitfalls
- Update hi and lo from the **old** values together (save them first).
- All-negative single values, zeros between negatives, and an even count of negatives are the tests that fail.
