## Intuition
With prefix sums S, a squad j + 1 … i has strength `S_i − S_j`, so `dp[i] = max over j < i of dp[j] + a(S_i − S_j)² + b(S_i − S_j) + c`. Expand and keep only the terms that mix i and j: `dp[i] = aS_i² + bS_i + c + max over j of (−2aS_j)·S_i + (dp[j] + aS_j² − bS_j)`. Each j is a line with slope `−2aS_j` evaluated at x = S_i, and we want the **highest** line: the convex hull trick for a maximum.

## Approach
- `dp[0] = 0`, line 0 is `y = 0`.
- Since a < 0 and S rises, new slopes `−2aS_j` rise and queries `S_i` rise.
- Query: pop the front while the next line is at least as high at x; the front gives `dp[i]`.
- Insert: with the last two lines (m₁, b₁), (m₂, b₂) and the new (m, b), drop the last one while `(b − b₁)(m₂ − m₁) ≥ (b₂ − b₁)(m − m₁)`.
- Answer: `dp[n]`.

## Why it works
For a maximum with rising slopes, the upper envelope uses lines in order of slope, each on one interval of x. The test asks whether the new line overtakes line −2 no later than line −1 does; if so, line −1 is never on top. Queries move right, so lines passed at the front are never needed again. This is APIO 2010 "Commando", a classic.

## Complexity
$O(n)$ time.

## Pitfalls
- S reaches 10⁷, so slopes reach 10⁸ and intercepts about 10¹⁵; the hull test's products reach 10²³: use 128-bit arithmetic or BigInt.
- For a maximum the comparisons flip compared with the minimum version; check with the sample.
- b and c can be negative, so never assume a squad's value is positive; `dp` must allow negative totals.
