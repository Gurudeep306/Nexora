## Intuition
Run BFS **backwards from n**, not forwards from 1. Then every node knows how far it is from the finish. Standing on any node u, a step is "on some shortest path" exactly when it goes to a neighbour one closer to n. To make the path smallest in dictionary order, always take the smallest such neighbour: the first place two paths differ decides the order, so a greedy choice at each step is right.

## Approach
1. BFS from n gives `d[v]`, the distance from v to n.
2. If `d[1] == -1`, print -1.
3. Otherwise start at u = 1. While u ≠ n, move to the smallest neighbour v with `d[v] == d[u] − 1`, and record it.
4. Print `d[1]` and the recorded path.

## Why it works
A walk that always steps to a neighbour with d one smaller reaches n in exactly `d[1]` steps, so it is a shortest path. Conversely, every shortest path from 1 must take such steps, since each edge changes d by at most 1. Among all shortest paths, the dictionary-smallest one must pick the smallest allowed node at the first step (anything bigger loses right there), and then the smallest at the next step, and so on. Because the distances came from n, every allowed choice still has a way to finish, so the greedy never walks into a dead end. That is the reason BFS runs from n: if you ran it from 1 and walked greedily forward, a small neighbour could lead somewhere that is not on the way to n.

## Complexity
$O(n + m)$: one BFS, then a walk that looks at each node's list at most once.

## Pitfalls
- BFS from 1 plus parent pointers gives *a* shortest path, not the dictionary-smallest one.
- Reconstructing from n back to 1 with "smallest parent" choices minimises the path read backwards, which is a different order.
- Print the number of edges (k), not the number of nodes (k + 1).
