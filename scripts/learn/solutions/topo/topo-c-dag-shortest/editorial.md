## Intuition
Dijkstra fails with negative arrows and Bellman-Ford is slow. A DAG needs neither: relax every arrow once, in topological order. When a node's turn comes, every route into it has already been tried.

## Approach
Run Kahn's algorithm. Keep `dist[v]` = infinity for all nodes except `dist[s] = 0`. When u is removed and `dist[u]` is finite, for each arrow `u → v` of weight w set `dist[v] = min(dist[v], dist[u] + w)`. Print every distance, or INF when it stayed infinite.

## Why it works
A shortest route to v ends with an arrow `u → v`, and u comes before v in topological order, so `dist[u]` is already its true shortest distance when the arrow is relaxed. By induction along the order every distance is exact. Negative weights cause no trouble because nothing is ever revisited, and with no cycle there is no negative cycle to make distances meaningless.

## Complexity
$O(n + m)$ time and memory, faster than Dijkstra even when all weights are positive. Distances can reach about 2·10^14 in size: use 64-bit integers.

## Pitfalls
- Using a large number like 10^18 as infinity and then adding a negative weight to it: it stops looking infinite. Skip nodes whose distance is still infinite.
- Running Dijkstra anyway: with negative arrows it can settle a node too early.
