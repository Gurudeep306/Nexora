## Intuition
f(r) = r³ grows, so for y ≥ 1 the root lies in [0, y], and comparing mid³ with y tells which half holds it. On real numbers there is no "mid + 1": keep both halves closed and stop after a fixed number of halvings.

## Approach
Work with y = |x|. lo = 0, hi = max(1, y). Repeat 100 times: mid = (lo + hi) / 2; if mid · mid · mid < y then lo = mid, else hi = mid. The root of x is lo, with a minus sign if x < 0. Print it with 6 decimals.

For x = 20 the interval goes [0, 20], [0, 10], [0, 5], [2.5, 5], … and settles on 2.714418.

## Why it works
Invariant: lo³ < y ≤ hi³ (or lo = 0), so the root stays in [lo, hi]. Each step halves the width; after 100 steps it is below 10⁹ / 2¹⁰⁰, far less than a double can show, so lo is the closest double to the root. The cube root of a negative number is minus the cube root of its absolute value.

## Complexity
O(100) per query, O(1) memory.

## Pitfalls
- Stopping with while (lo != hi) can loop forever on doubles: use a fixed count.
- pow(x, 1/3) returns NaN for negative x in most languages.
- Print exactly 6 decimals; in Java, BigDecimal avoids locale and rounding surprises.
