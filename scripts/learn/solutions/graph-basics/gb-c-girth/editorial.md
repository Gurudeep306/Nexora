## Intuition
Run BFS from a node s. BFS builds a tree of shortest paths. Any edge u–v that is **not** a tree edge closes a loop: from s down to u, across to v, and back up to s. Its length is at most `dist[u] + dist[v] + 1`. If s lies on a shortest cycle, then BFS from s finds that cycle exactly, as the moment two search waves running around it meet. Doing this from every s and taking the minimum gives the shortest cycle.

## Approach
For every source s:
1. BFS from s, recording `dist` and `parent`.
2. When popping u and looking at neighbour v: if v is unseen, it is a tree edge. If v is seen and v is not u's parent, record `dist[u] + dist[v] + 1` as a candidate.
3. Stop this BFS early once `2·dist[u] + 1` is at least the best found so far, since nothing deeper can beat it.

Print the smallest candidate, or -1.

## Why it works
**Never too small:** each candidate is the length of a closed walk s → u → v → s that uses the edge u–v once. Its two tree paths split at some node, and from there the walk contains a real cycle no longer than the candidate. **Finds the best:** let C be a shortest cycle, length g, and s a node on it. Every node of C is within ⌊g/2⌋ of s along C, and BFS distances are true shortest distances, so BFS from s reaches the "far side" of C from both directions. At the meeting edge the formula gives at most g. Since every candidate is at least g, the minimum is exactly g.

## Complexity
$O(n \cdot (n + m))$: one BFS per node. For n = 1000 and m = 2000 that is about 3 million steps. The early stop usually makes it much faster.

## Pitfalls
- One BFS from node 1 only: it finds a cycle, but not necessarily the shortest (the shortest may be far from node 1).
- Forgetting the parent check: the tree edge back to the parent would report a "cycle" of length 2.
- Using DFS: DFS distances are not shortest, so the meeting formula overestimates.
