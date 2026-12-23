## Intuition
Change "count" to "cheapest": `best[r][c]` is the least cost of a route ending at (r, c). The route came from above or the left, so `best[r][c] = cost[r][c] + min(best[r − 1][c], best[r][c − 1])`.

## Approach
One row. The first cell of each row can only come from above: `row[0] += cost[r][0]` (row[0] starts at 0 before the first row). Other cells: `row[c] = cost + min(row[c], row[c − 1])`, where `row[c]` is still the cell above. On the first row, the "above" values are infinity. Print the last cell.

1 3 1 / 1 5 1 / 4 2 1: rows 1 4 5 → 2 7 6 → 6 8 7. Answer 7.

## Why it works
A cheapest route to (r, c) has a last move; the route before it must be a cheapest route to its start, or swapping in a cheaper one would lower the total. Both starts are filled before (r, c) in row order.

## Complexity
$O(r \cdot c)$ time, $O(c)$ memory.

## Pitfalls
- Use infinity, not 0, for "outside the grid" on the first row, or the min picks a route that does not exist.
- Both corners' costs are paid.
