## Intuition
To print the route that is first in dictionary order, we decide moves from the start: at each cell, go down (`D`) if going down can still collect the maximum, else go right. To know what each move can still collect, fill the table **backwards**: `best[r][c]` = the most gold from (r, c) to the corner.

## Approach
1. Fill from the bottom-right: `best[r][c] = gold[r][c] + max(best[r + 1][c], best[r][c + 1])`, using only the neighbours that exist.
2. Walk from (0, 0): if a down move exists and `best[r + 1][c] ≥ best[r][c + 1]` (or there is no right move), write `D` and go down; else write `R`.

Print `best[0][0]` and the route.

## Why it works
best[r][c] is exact by the usual last-move argument, read in reverse (the first move from (r, c) goes down or right). At every cell, a move keeps the route optimal exactly when its best value equals the larger of the two. Choosing `D` whenever it is optimal gives the dictionary-smallest optimal route, because `D < R` and an earlier `D` beats any later difference.

## Complexity
$O(r \cdot c)$ time and memory (the full table is kept for the walk).

## Pitfalls
- A forward table ("best route **to** a cell") makes the dictionary rule hard: the choice must be made from the start, which needs values **from** each cell.
- On the last row only `R` is possible, on the last column only `D`.
