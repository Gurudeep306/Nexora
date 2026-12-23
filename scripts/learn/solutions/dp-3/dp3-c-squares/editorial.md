## Intuition
`dp[d][i]` = least tiredness for the first i tasks in d days, with `dp[d][i] = min over j < i of dp[d−1][j] + (P[i] − P[j])²` (P = prefix sums). That is $O(g n^2)$ = 4.5 · 10⁸. The saving fact: the best split point `opt(i)` never moves left as i grows (more tasks never make the last day start earlier). So compute the middle i of a range first, then each half only searches its side of `opt(mid)`. This is the divide and conquer optimisation.

## Approach
For each day d = 1 … g, fill row `cur` from row `prev` with a recursive (or stacked) `solve(lo, hi, optLo, optHi)`:
- `mid = (lo + hi) / 2`; try every j in `[optLo, min(mid − 1, optHi)]`, keep the best value and its j as `opt`.
- `solve(lo, mid − 1, optLo, opt)` and `solve(mid + 1, hi, opt, optHi)`.

`prev` starts as `[0, ∞, ∞, …]` (zero tasks in zero days). The answer is the last row's value at n.

## Why it works
The cost `(P[i] − P[j])²` satisfies the quadrangle inequality (it is a convex function of a range sum with positive items), which makes `opt(i)` monotone. With that, the ranges given to the two halves always contain their true best j. Each recursion level scans about n candidates in total, and there are log n levels.

## Complexity
$O(g \cdot n \log n)$: about 50 · 3000 · 12 ≈ 1.8 · 10⁶ cost evaluations.

## Pitfalls
- Each day needs at least one task: j must be ≤ mid − 1, and rows with i < d are ∞ (skip ∞ values of `prev`).
- Day sums reach 3 · 10⁶, so squares reach 9 · 10¹²: use 64-bit integers.
- Recursion depth is only log n, so recursion is fine here; the Python version uses a stack to save call overhead.
