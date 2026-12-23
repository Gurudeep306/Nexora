## Intuition
Every route to v arrives through one last arrow `u → v`. So the number of routes to v is the sum of the numbers of routes to each such u. In topological order those sums are ready when needed.

## Approach
Set `ways[1] = 1` and every other to 0. Run Kahn's algorithm over the whole graph. When u is removed, add `ways[u]` to `ways[v]` for each arrow `u → v`, modulo 10^9 + 7. Print `ways[n]`.

## Why it works
Routes from 1 to v are split by their last arrow into disjoint groups, one per predecessor u, and the group for u has exactly `ways[u]` routes. Kahn's order guarantees every predecessor is final before v is used. Nodes not reachable from 1 keep 0 and add nothing. Running Kahn's algorithm on every node (not only those reachable from 1) is needed so that in-degrees reach zero.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Starting Kahn's queue with only node 1: nodes with arrows from unreachable nodes then never reach in-degree 0.
- Forgetting the modulo: the count doubles with every diamond, so it explodes quickly.
- Counting with DFS and no memo: exponential.
