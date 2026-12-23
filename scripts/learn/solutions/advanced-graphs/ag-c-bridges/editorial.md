## Intuition
A road is critical exactly when it lies on no cycle: a bridge. One DFS with entry times and low-links finds every bridge: the tree road from u down to v is a bridge when nothing in v's subtree has a back edge reaching u or above.

## Approach
Run the low-link DFS (iteratively; the map can be one long chain). Skip only the road you came in on. When v finishes, low[u] = min(low[u], low[v]), and if low[v] > tin[u] the road u–v is a bridge. Collect the bridges as (smaller, larger), sort, and print.

## Why it works
In an undirected DFS every non-tree road joins a town to one of its ancestors. The only ways out of v's subtree are the road u–v and back edges from the subtree. low[v] > tin[u] says every such back edge lands inside the subtree, so removing u–v cuts it off; otherwise a back edge gives a detour.

## Complexity
$O(n + m)$ time plus $O(k \log k)$ to sort the k bridges.

## Pitfalls
- Skipping every road to the parent town instead of just the one used.
- The map may be in several pieces: start a DFS from every unvisited town.
- Print each bridge with the smaller town first.
