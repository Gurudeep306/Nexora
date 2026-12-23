## Intuition
Every pair of points can be joined, so the graph is complete: about n²/2 edges. Building and sorting them all for Kruskal costs memory and a log factor. Prim's array version never stores an edge: it computes each distance when it needs it.

## Approach
`best[v]` is the cheapest way to attach point v to the tree; start with point 0 at 0 and everything else at ∞. Repeat n times: pick the unfinished point u with the smallest `best`, add it to the total, then for every unfinished v compute `|x_u − x_v| + |y_u − y_v|` and lower `best[v]` if it is smaller.

## Why it works
This is Prim's algorithm on the complete graph, with the edge weights computed on the fly. The cut property shows each chosen edge is safe; nothing depends on the edges being stored.

## Complexity
$O(n^2)$ time and $O(n)$ memory.

## Pitfalls
- Storing all n² edges for Kruskal: 10⁶ edges and a sort, much heavier.
- Coordinates up to 10⁶ make one distance up to 4·10⁶ and the total up to about 6·10⁹: use 64-bit totals.
- Repeated points cost 0 to join, which is fine.
