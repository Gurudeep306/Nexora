## Intuition
Every step costs the same, so breadth-first search finds the fewest steps: it visits all cells 1 step away, then all cells 2 steps away, and so on. The first time it reaches T, that distance is the answer.

## Approach
Find S. `dist[S] = 0`, queue = [S]. Pop a cell; if it is T, print its distance. Otherwise, for each neighbour inside the grid that is not a wall and not yet visited, set `dist = dist + 1` and push it. If the queue empties, print −1.

## Why it works
The queue holds cells in non-decreasing distance order, so each cell is first reached by a shortest path, and its distance is set once.

## Complexity
O(r·c) time and memory.

## Pitfalls
- DFS finds *a* path, not the shortest.
- Mark a cell visited when it is pushed, not when it is popped, or it can be pushed many times.
