## Intuition
The sudoku search, but on a 4 × 4 grid with 2 × 2 boxes, and counting every completion instead of stopping. The grid is so small that filling cells in reading order is enough.

## Approach
1. Read the digits; if a given digit repeats in a row, column or box, print 0. Otherwise set the row, column and box masks.
2. List the empty cells. `go(k)`: at the end return 1; else for each digit 1–4 free in the cell's row, column and box: set, add `go(k + 1)`, clear.

## Why it works
Each step keeps all three rules, and each legal digit is tried, so the leaves are exactly the valid fillings, each once.

## Complexity
The empty 4 × 4 sudoku has 288 completions; the whole tree has at most a few thousand nodes.

## Pitfalls
- Box index for 2 × 2 boxes: `(r / 2) * 2 + c / 2`.
- Check the givens before searching, or a broken grid can still report completions of its empty cells.
