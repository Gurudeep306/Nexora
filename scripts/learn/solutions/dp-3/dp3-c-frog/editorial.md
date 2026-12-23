## Intuition
`dp[i] = min over j < i of dp[j] + (h[i] − h[j])² + C`. Expand the square: `dp[i] = h[i]² + C + min over j of (−2h[j]) · h[i] + (dp[j] + h[j]²)`. For each earlier stone j that is a **line** with slope `−2h[j]` and intercept `dp[j] + h[j]²`, evaluated at x = h[i]. So each step asks "which line is lowest at x?" and then adds one new line: the convex hull trick.

## Approach
- Keep the lines in a deque forming the lower hull. Heights rise, so new slopes fall, and queries x = h[i] rise.
- Query: pop the front while the next line is at least as low at x; the front line gives `dp[i]`.
- Insert line i at the back, first popping the last line while it is never the lowest: with the last two lines a, b and the new line c, b is useless when c meets a no later than b does, which is `(B_c − B_a)(M_a − M_b) ≤ (B_b − B_a)(M_a − M_c)`.
- Answer: `dp[n − 1]` (with `dp[0] = 0`).

## Why it works
Among lines with falling slopes, the lower envelope uses each line on one interval of x, in order. A line hidden by its neighbours is never needed again. Because queries also move right, a line passed at the front is never needed again either. Every line enters and leaves once.

## Complexity
$O(n)$ time.

## Pitfalls
- The hull test multiplies an intercept (up to about 2 · 10¹⁷, since C reaches 10¹²) by a slope difference (up to 2 · 10⁶): that passes 2⁶³. Use 128-bit products (`__int128`, `Math.multiplyHigh`, Python's integers, BigInt).
- Compare with `≤` consistently so that equal lines don't pile up.
- The same rule with rising slopes flips the inequality; check signs with a tiny example.
