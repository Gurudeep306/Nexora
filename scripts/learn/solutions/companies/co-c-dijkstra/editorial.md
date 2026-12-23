## Intuition
With non-negative road times, the unvisited junction with the smallest known time can never be improved later: any other route to it would pass through a junction that is already at least as far. So settle junctions in order of distance, using a min-heap.

## Approach
`dist[1] = 0`, heap = [(0, 1)]. Pop (d, u); if d is larger than dist[u], it is an old entry: skip it. Otherwise, for each road (u, w, c): if `d + c < dist[w]`, set it and push (d + c, w). At the end print dist[n] or −1.

Example: 1→3 (1), 3→2 (2), 2→4 (5) → 8, cheaper than 1→2→4 (9) or 1→3→4 (10).

## Why it works
When a junction is popped with its current distance, every unsettled junction has a distance at least as large, and roads only add time, so no later path can be shorter.

## Complexity
O((n + m) log m) time with lazy deletion, O(n + m) memory.

## Pitfalls
- Times add up to 10¹⁴: use 64-bit distances.
- BFS is only right when every road costs the same.
- Skip stale heap entries, or the run can slow to O(m²).
