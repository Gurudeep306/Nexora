## Intuition
Both x² and √x grow with x, so g(x) = x² + √x is increasing and crosses c exactly once. That makes bisection work: if g(mid) < c, the solution is to the right of mid; otherwise it is at or to the left.

## Approach
lo = 0, hi = c (g(c) ≥ c² ≥ c when c ≥ 1). Repeat 100 times: mid = (lo + hi) / 2; if mid² + √mid < c then lo = mid, else hi = mid. Print lo with 6 decimals.

For c = 2 the answer is exactly 1 (1 + 1 = 2); bisection prints 1.000000.

## Why it works
Invariant: g(lo) < c ≤ g(hi), so the solution stays in [lo, hi]. 100 halvings shrink [0, 10¹⁰] far below the precision of a double, so lo is the solution to the last bit.

## Complexity
O(100) per query, O(1) memory.

## Pitfalls
- Use a fixed number of halvings rather than an epsilon test on the value of g, which is huge for large c.
- hi = c is enough; do not use c² as the bound, it only wastes steps.
