## Intuition
Every step costs the same, so the fewest steps is a breadth-first search from S: BFS reaches cells in order of their step count, so the first time it reaches E is the shortest way.

## Approach
Find S. `dist[S] = 0`, queue S. Pop a cell; if it is E, print its distance. Otherwise push each open neighbour not seen yet with distance + 1. If the queue runs out, print −1.

Example: `S.#. / ..#E / #...` needs 6 steps: down, right, down, right, right, up, passing under the wall.

## Why it works
BFS processes all cells at distance d before any at distance d + 1, and it marks a cell when it first reaches it, which is along a shortest route. So the distance stored for E when it is popped is the fewest steps. If E is never reached, walls separate it from S.

## Complexity
O(R·C) time and memory.

## Pitfalls
- Marking a cell as seen when it is popped instead of when it is pushed lets it enter the queue many times.
- DFS finds *a* path, not the shortest one.
