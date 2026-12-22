## Intuition
Every land cell is a node, joined to the land cells directly up, down, left and right. An island is a connected component of that graph. So "count the islands" is "count the components", with the neighbour list computed on the fly from the 4 directions.

## Approach
Scan the cells row by row. When you meet a land cell not yet visited, add one island and flood it: push it, mark it, and keep popping cells and pushing their unvisited land neighbours. Every cell of that island gets marked, so the scan never counts it again.

## Why it works
This is the component-counting loop from the components lesson. Each flood marks exactly one whole island (all land reachable by 4-direction steps), and each island is started exactly once: at its first cell in reading order.

## Complexity
$O(RC)$: each cell is scanned once and flooded at most once, checking 4 neighbours.

## Pitfalls
- Diagonals: the statement joins only up, down, left and right. The third edge case (a checkerboard of 1s) has 5 islands, not 1.
- Recursive flood fill on a 500 × 500 all-land map is 250,000 levels deep: a stack overflow. Use an explicit stack or a queue.
- Marking cells on pop instead of push: the same cell can be pushed many times.
- Overwriting the input grid with 0 as the "visited" mark is a common space-saving trick and works here too.
