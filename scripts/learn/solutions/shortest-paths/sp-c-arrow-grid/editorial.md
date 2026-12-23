## Intuition
From each cell you can step to any of its neighbours: in the direction the sign points for free, or in another direction by changing the sign, for 1. That makes a grid graph with costs 0 and 1, and the fewest sign changes is the 0-1 BFS distance from the top-left to the bottom-right cell.

## Approach
Number cells `y·c + x`. Run 0-1 BFS from cell 0. From cell (y, x), for each of the four directions inside the grid, the cost is 0 if it matches the cell's letter and 1 otherwise. Print the distance of the last cell.

## Why it works
A walk that changes some signs visits cells; for each cell where it leaves in a direction different from the sign, it pays 1. A shortest walk never needs to visit a cell twice (a loop only adds cost), so each cell's sign is changed at most once and the cost equals the number of changed signs.

## Complexity
$O(r \cdot c)$: each cell has 4 edges.

## Pitfalls
- Plain BFS counts steps, not changes.
- Letting moves leave the grid.
- A 1 × 1 grid needs 0 changes.
