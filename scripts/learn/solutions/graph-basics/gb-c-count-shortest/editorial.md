## Intuition
BFS already sorts nodes into rings by distance. A shortest path to v must arrive from a node u in the ring just before v, along an edge. So the number of shortest paths to v is the sum of the counts of all such u. Because BFS finishes ring d before it starts ring d + 1, every u's count is final before it is used.

## Approach
`dist[1] = 0`, `ways[1] = 1`. BFS from 1. When popping u, for each neighbour v:
- if v is unseen, set `dist[v] = dist[u] + 1` and push it;
- then, if `dist[v] == dist[u] + 1`, add `ways[u]` to `ways[v]` (mod 10^9 + 7).

Print `ways[n]` (it stays 0 if n is never reached).

## Why it works
Every shortest path to v ends with an edge u → v where `dist[u] = dist[v] − 1`. Group the paths by that last u: the paths through u number exactly `ways[u]`, and different u give different paths. So `ways[v]` is the sum over those u, which is what the update adds. When u is popped, every node at distance `dist[u] − 1` has already been popped and has already added into `ways[u]`, so `ways[u]` is final at that moment.

## Complexity
$O(n + m)$: one BFS with a constant amount of extra work per edge.

## Pitfalls
- Adding only when v is first discovered: that counts one parent per node, so the answer is always 1.
- Adding along edges inside the same ring (`dist[v] == dist[u]`) or backwards: those edges are never on a shortest path.
- Forgetting the modulus: counts double at every ring of a layered graph and overflow 64 bits quickly.
