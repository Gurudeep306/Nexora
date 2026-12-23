## Intuition
Dijkstra's "closest town is final" rule breaks with negative arrows: a far town might lead back through a big negative arrow. Bellman-Ford makes no such bet. It relaxes **every** arrow, again and again. A shortest path without cycles has at most n − 1 arrows, and each round fixes at least one more arrow of it, so n − 1 rounds are enough, unless a negative cycle keeps lowering things forever.

## Approach
1. `d[1] = 0`, others ∞. Repeat up to n − 1 rounds: for each arrow u → v of weight w with `d[u]` finite, set `d[v] = min(d[v], d[u] + w)`. Stop early if a round changes nothing.
2. Every arrow that **still** improves after that points into a node that a negative cycle can lower. Mark those nodes, then mark everything reachable from them (DFS or BFS).
3. Print `-INF` for marked nodes, `INF` for unreachable ones, the distance otherwise.

## Why it works
After round k, `d[v]` is at most the best path to v with at most k arrows. Without negative cycles, the best path has at most n − 1 arrows, so nothing can improve afterwards. If something still improves, there is a reachable negative cycle feeding it; any node reachable from that cycle can be pushed down without limit, and no other node can.

## Complexity
$O(n \cdot m)$ time, $O(n + m)$ memory.

## Pitfalls
- Relaxing from `d[u] = ∞`: "∞ + (−5)" must not count as a route.
- Marking only the nodes whose arrow improved in round n, not everything reachable from them.
- Reporting -INF for a negative cycle that node 1 cannot reach.
