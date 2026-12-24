## Intuition
With non-negative road lengths, the unsettled town with the smallest tentative distance can never be improved later: any other route to it passes through a town that is at least as far. So settle towns in order of distance, and a min-heap is exactly the tool that hands out "the closest town not yet settled".

## Approach
1. dist = −1 everywhere (unsettled). Push (0, town 1).
2. Pop (d, u). If u is already settled, skip it (an outdated entry). Otherwise dist[u] = d.
3. For each road (u, v, w) with v unsettled, push (d + w, v) if it improves v's best tentative distance.
4. Repeat until the heap is empty. Print dist.

## Why it works
Claim: when u is popped for the first time, d is its true distance. Suppose a shorter path existed; it leaves the settled set at some edge (x, y) with y unsettled. When x was settled, (dist[x] + w, y) was pushed, and that value is ≤ the shorter path's length < d, so it would have been popped before (d, u). Contradiction. Skipping outdated entries replaces decrease-key.

## Complexity
O((n + m) log m): every road pushes at most one entry per direction. Memory O(n + m).

## Pitfalls
- Distances reach 10⁵ · 10⁹ = 10¹⁴: use 64-bit integers.
- Skip a popped town that is already settled; otherwise its roads are relaxed many times.
- Zero-length roads and self-loops are allowed and need no special case.
- Dijkstra is wrong with negative lengths (use Bellman–Ford).
