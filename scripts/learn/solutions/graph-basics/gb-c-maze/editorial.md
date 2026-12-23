## Intuition
Each open cell is a node, joined to its open neighbours up, down, left and right. Every move costs one, so the fewest moves from S to E is a BFS shortest path on that grid graph. The walls are simply nodes that do not exist.

## Approach
Find S. Set `dist[S] = 0` and push it. Pop a cell; if it is E, print its distance. Otherwise push each in-bounds neighbour that is not a wall and not yet seen, with distance one more. If the queue empties, print -1.

## Why it works
This is BFS with unit edges: cells leave the queue in order of distance from S, so the first time E is popped its distance is the fewest moves. Walls are never entered, and S and E themselves are open cells.

## Complexity
$O(RC)$: each cell is pushed at most once.

## Pitfalls
- DFS finds *a* way out, not the shortest. It can wander the whole maze first.
- Treating `S` or `E` as walls because they are not `.`: test for `#` instead.
- Storing (r, c) pairs in Python tuples is fine, but a flat index `r * C + c` is faster on a 500 × 500 grid.
