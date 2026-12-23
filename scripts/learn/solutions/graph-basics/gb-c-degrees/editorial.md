## Intuition
An edge `u v` has two ends. Each end adds one to the degree of the node it touches. So you never need to build the graph: read each edge once and bump two counters.

## Approach
Keep an array `deg[1..n]`, all zero. For every edge `u v`, do `deg[u]++` and `deg[v]++`. Print the array.

## Why it works
The degree of x is the number of edges with x as an end. Every edge is read exactly once and adds exactly one to each of its two ends, so after all m edges `deg[x]` counts exactly the edges touching x. As a check, the counters always add up to 2m (the handshake lemma): every edge is counted twice, once per end.

## Complexity
$O(n + m)$ time and $O(n)$ memory. No adjacency list is needed.

## Pitfalls
- Adding only to `deg[u]`: that counts out-degree in a directed reading, not the degree of an undirected graph.
- 1-indexed nodes: size the array `n + 1`, or subtract one from every label.
- A node with no edges still gets a line entry: print `0`, not nothing.
