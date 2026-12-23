## Intuition
With different road lengths, BFS's waves no longer work: one long road can be worse than three short ones. Dijkstra fixes this by always finishing the town that is closest to the start among those not finished yet. Since roads are never negative, nothing found later can beat that town's distance.

## Approach
Keep `d[v]`, the best distance found so far (∞ at first, 0 for town 1), and a min-heap of `(d, v)` pairs. Repeatedly pop the smallest pair. If it is stale (its distance is bigger than `d[v]`), skip it. Otherwise relax every road v–x of length w: if `d[v] + w < d[x]`, set `d[x] = d[v] + w` and push `(d[x], x)`. Print -1 for towns that stay at ∞.

## Why it works
When a town v is popped with `d[v]` fresh, every other route to v must leave the finished towns through some unfinished town whose distance is already at least `d[v]`; adding non-negative roads can only make it longer. So `d[v]` is final. This "lazy deletion" version pushes duplicates instead of decreasing keys; skipping stale pairs keeps it correct.

## Complexity
$O((n + m) \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- 32-bit distances: up to 2·10⁵ roads of 10⁹ each needs 64 bits.
- Forgetting the stale check: still correct, but much slower on dense inputs.
- Using a max-heap by mistake (C++ `priority_queue` is a max-heap by default; push negatives or use `greater<>`).
