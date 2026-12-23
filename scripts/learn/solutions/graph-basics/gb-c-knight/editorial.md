## Intuition
Each square of the board is a node. Two squares are joined if a knight jumps between them in one move. Every move costs the same (one), so "fewest moves" is a shortest path with unit edges: BFS. The graph is never built. You work out a square's neighbours on the fly from the 8 jump offsets.

## Approach
`dist` is an N × N table of −1. Set the start to 0 and push it. Pop a square, try the 8 offsets (±1, ±2) and (±2, ±1), and for each one that stays on the board and is unseen, set its distance and push it. Stop when the target is popped, or when the queue runs dry (then print -1).

## Why it works
This is plain BFS on the implicit graph, so the first time the target is reached is with the fewest moves (see the BFS lesson's ring argument). On boards with N ≥ 4 every square is reachable; on tiny boards (N = 2 or 3) some squares are not, which is where -1 comes from. When the start equals the target, the answer is 0.

## Complexity
$O(N^2)$: each of the N² squares is pushed once and tries 8 moves. For N = 500 that is 250,000 squares.

## Pitfalls
- Forgetting the board edge check: offsets can step to row 0, row N + 1, or beyond.
- Building an explicit adjacency list for 250,000 squares: possible, but slower and pointless.
- Using DFS: it finds *a* route, not the shortest.
