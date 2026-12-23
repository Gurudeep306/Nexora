## Intuition
Moving into an open cell is free; moving into a wall costs 1 (you break it). The cost belongs to the cell you step **into**, so every move costs 0 or 1, and the fewest walls broken is a 0-1 BFS distance on the grid.

## Approach
Run 0-1 BFS from S. Stepping from a cell to a neighbour costs 1 if the neighbour is `#`, else 0. Print the distance of T. T is always reachable, because any wall can be broken.

## Why it works
A route's cost is the number of walls it enters. A shortest route never enters the same cell twice, so it never pays for one wall twice, and the cost equals the number of distinct walls broken. 0-1 BFS finds the cheapest route exactly, as Dijkstra would.

## Complexity
$O(r \cdot c)$.

## Pitfalls
- Charging for the cell you leave instead of the one you enter.
- Plain BFS with walls blocked: it answers a different question and returns "unreachable".
- Dijkstra with a heap is fine but slower on 160,000 cells.
