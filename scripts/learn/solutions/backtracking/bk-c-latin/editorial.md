## Intuition
Same shape as sudoku without boxes, but now we **count** completions instead of stopping at the first. Keep a mask of used values per row and per column; at each empty cell try every value missing from both.

## Approach
1. Read the grid. If a given value repeats in a row or a column, print 0.
2. List the empty cells in row order. `go(k)`: if k equals the number of empty cells, return 1. For cell (r, c), for each v with `!(row[r] >> v & 1) && !(col[c] >> v & 1)`: set the bits, add `go(k + 1)`, clear the bits.

## Why it works
Every placement keeps both rules true, and every value allowed at a cell is tried, so the leaves are exactly the valid completions, each reached once (cells are filled in a fixed order).

## Complexity
The empty 5 × 5 square has 161280 completions; with at least 5 given cells the counts here stay below a few thousand, and the search tree is small. $O(n^2)$ space.

## Pitfalls
- Check the given cells first: two equal givens in a row mean the answer is 0, even with no empty cells.
- A full, valid grid has exactly one completion: itself.
