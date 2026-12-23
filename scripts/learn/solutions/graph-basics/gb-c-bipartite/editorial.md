## Intuition
Try to colour the graph with two colours so that every edge joins different colours. Once you colour one node, its neighbours are forced (the other colour), then their neighbours are forced, and so on. There is never a choice inside a component, so just follow the forcing with BFS. If an edge ever ends up with the same colour on both ends, no split exists.

## Approach
For every uncoloured node s, give it colour 1 and BFS. Popping u, for each neighbour v:
- uncoloured: give it `3 − col[u]` (the other colour) and push it;
- same colour as u: print NO.

If all components finish, print YES.

## Why it works
In a connected component, BFS colours each node by the parity of its distance from s: even distances get 1, odd get 2. Any valid split must agree with this up to swapping the two colours, because every edge flips the colour. So if BFS finds a clash, no split exists. Equivalently, the clash edge plus the two BFS paths back to their common ancestor form a cycle of odd length, and an odd cycle can never be two-coloured. If no clash appears, every edge joins different colours by construction.

## Complexity
$O(n + m)$.

## Pitfalls
- Only colouring from node 1: other components may hold the odd cycle (third edge case).
- Using DFS recursion on 10^5 nodes: fine in theory, but it overflows in Python and JavaScript. BFS is the safe default.
- A graph with no edges is bipartite. So is a tree, and so is any even cycle.
