## Intuition
Traverse the graph and remember, for each node, the edge you arrived by (its parent). Every edge you meet is then one of two kinds: it leads to a new node (a tree edge), or it leads to a node you have already seen. In an undirected graph, the only harmless "already seen" neighbour is your own parent, which is just the edge you came in on, looked at from the other side. Any other seen neighbour means there are two different routes to it: a cycle.

## Approach
For every unseen start node, run a BFS (or DFS) that records `parent[v]`. When popping u, for each neighbour v:
- unseen: mark it, set `parent[v] = u`, push it;
- seen and `v ≠ parent[u]`: print YES.

If every component finishes without that, print NO.

A quick cross-check: a forest on n nodes with c components has exactly n − c edges, so a graph with more edges than that must have a cycle.

## Why it works
If the search never meets a seen non-parent neighbour, every edge it looked at was a tree edge or a tree edge seen backwards. So the edges form a forest, which has no cycle. If it does meet one, say u sees v, then u and v are already connected through the search tree, and the edge u–v is a second, different connection. A tree path plus one extra edge closes a cycle. The "no repeated edges" promise matters: with a doubled edge u–v, the parent itself would form a cycle of length 2.

## Complexity
$O(n + m)$.

## Pitfalls
- Forgetting the parent check: every edge is seen twice, so every graph with an edge would look cyclic.
- Checking only from node 1: the cycle can sit in a different component.
- Using the directed-graph test (grey nodes) here, or this test on directed graphs: they answer different questions.
