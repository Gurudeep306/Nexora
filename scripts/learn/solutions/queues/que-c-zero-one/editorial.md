## Intuition
Each step costs 0 (onto an open cell) or 1 (onto a wall). With only these two costs, Dijkstra's priority queue can be replaced by a deque: a cell reached for free has the same distance as the cell it came from, so it goes to the **front**; a cell that cost a wall goes to the **back**. The deque then always holds distances d and d + 1, in order. This is 0-1 BFS.

## Approach
`dist[start] = 1` if the start is a wall, else 0. Push the start. Pop from the front; for each neighbour with step cost w, if `dist[cell] + w < dist[next]`, update it and push it at the front when w = 0, at the back when w = 1. The answer is `dist[end]`.

## Why it works
The deque stays sorted by distance and holds at most two distinct values, d and d + 1, so the front is always a cell with the smallest tentative distance, just as Dijkstra would choose. A cell may be pushed twice, but its final distance is fixed when it is first popped with that distance.

## Complexity
Each cell is pushed at most a few times and checks four neighbours: $O(rc)$ time and memory, with no logarithm.

## Pitfalls
- Plain BFS (one queue) is wrong here: it counts steps, not walls.
- A cell may be improved after it was pushed; checking `dist` before relaxing handles stale entries.
- Count the start and end cells if they are walls.
