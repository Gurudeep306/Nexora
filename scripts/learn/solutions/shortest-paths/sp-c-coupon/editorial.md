## Intuition
Where you are is not the whole story: whether you still hold the coupon changes what you can do next. So make the state (city, coupon used?). That gives 2n states, and every flight u → v of price w becomes up to three arrows between states: (u, 0) → (v, 0) for w, (u, 0) → (v, 1) for ⌊w/2⌋, and (u, 1) → (v, 1) for w. The answer is a plain Dijkstra on this bigger graph.

## Approach
`d[v][k]` for k ∈ {0, 1}. Start with `d[1][0] = 0`. Pop the smallest state (u, k). For each flight u → v of price w, relax (v, k) with `d + w`, and if k = 0 also relax (v, 1) with `d + ⌊w/2⌋`. Print `min(d[n][0], d[n][1])`.

## Why it works
Every real trip with at most one halved flight is exactly one path in the state graph with the same price, and back. The state graph's prices are non-negative, so Dijkstra is correct on it. Using the coupon is never worse than not using it, so `d[n][1] ≤ d[n][0]` in practice, but taking the minimum is safe.

## Complexity
$O((n + m) \log m)$, with twice the nodes and three times the arrows.

## Pitfalls
- Greedy "halve the most expensive flight on the cheapest route": the best route with a coupon can be a completely different route.
- Two Dijkstras (from 1 and to n on the reversed graph), then trying every flight as the halved one, also works. Don't forget the reversed graph for the second half.
- Prices reach about 10¹⁴: use 64-bit.
