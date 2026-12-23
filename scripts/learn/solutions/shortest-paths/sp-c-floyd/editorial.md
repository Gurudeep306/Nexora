## Intuition
With up to 10⁵ questions, running Dijkstra per question is too slow. But with only 300 towns, we can afford to compute **every** pair once. Floyd–Warshall does it with three nested loops: for each town k in turn, let every route use k as a stop in the middle, and see whether that shortens any pair.

## Approach
Fill `d[i][j]` with the shortest direct road (∞ if none, 0 on the diagonal; keep the minimum of parallel roads). Then:

for k, for i, for j: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`.

Answer each question by reading `d[a][b]` (-1 for ∞).

## Why it works
After the loop for k finishes, `d[i][j]` is the shortest route from i to j whose middle stops are all among towns 1 … k. Allowing k as well either changes nothing or splits the route at k into two parts that only use towns below k, both already optimal. After k = n, every town is allowed.

## Complexity
$O(n^3 + q)$ time, $O(n^2)$ memory.

## Pitfalls
- Putting the k loop inside: the order k, i, j is what makes it correct.
- ∞ + ∞ overflowing: skip when `d[i][k]` is ∞ or use a safe ∞ like 4·10¹⁸.
- Forgetting parallel roads: keep the shortest.
