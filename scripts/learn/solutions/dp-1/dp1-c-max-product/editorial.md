## Intuition
For sums, the best stretch ending at i only needed the best stretch ending at i − 1. For products, a very negative product can become the largest after one more negative number. So keep two values for stretches ending at i: the largest product `hi` and the smallest `lo`.

## Approach
Start with `hi = lo = best = a[0]`. For each next x, the stretch ending here is x alone, or x times a stretch ending just before:
`hi, lo = max(x, hi·x, lo·x), min(x, hi·x, lo·x)`, then `best = max(best, hi)`.

2 −1 2 −2: (hi, lo) = (2, 2), (−1, −2), (2, −4), (8, −4). Answer 8.

## Why it works
Multiplying by x is increasing for x > 0 and decreasing for x < 0, so the extreme products ending at i come from the extreme products ending at i − 1 (or from x alone, which restarts after a 0). Tracking both extremes therefore never loses the best one.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Compute the new hi and lo from the old pair together; updating hi first spoils lo.
- A 0 resets both to 0, and "x alone" restarts the stretch after it.
