## Intuition
An adjacency list gives every node its own list of neighbours. An undirected edge `u v` means u is v's neighbour and v is u's neighbour, so it goes into two lists.

## Approach
Make n empty lists. For each edge, append v to `adj[u]` and u to `adj[v]`. Sort each list, then print its length followed by its items.

In C, the compact form is CSR (compressed sparse row): count degrees, take prefix sums to get where each node's block starts, then drop every neighbour into its slot. One flat array of size 2m holds every list.

## Why it works
Each edge is written into exactly the two lists of its ends, so `adj[u]` holds exactly the nodes that share an edge with u. Its length is the degree of u. Sorting only changes the order, not the contents.

## Complexity
Building takes $O(n + m)$. Sorting costs $O(m \log m)$ in total, because the lists hold 2m items between them. Memory is $O(n + m)$, much less than the $n^2$ cells of a matrix when the graph is sparse.

## Pitfalls
- Adding the edge to only one list: that stores a directed graph, so v would not see u.
- Allocating an n × n table "just in case": with n = 10^5 that is 10^10 cells.
- Printing nothing for an isolated node: its line is just `0`.
