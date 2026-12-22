## Intuition
Zeroing as you scan is wrong: new zeros would spread too. First find which rows and columns hold an original zero, then zero them. The follow-up stores those marks in the grid's own first row and first column.

## Approach
Pass 1: `row0 = first row has a 0`, `col0 = first column has a 0`. For every other cell with 0, set `g[i][0] = 0` and `g[0][j] = 0` as marks. Pass 2: for i, j ≥ 1, zero the cell if `g[i][0] == 0` or `g[0][j] == 0`. Finally zero the first row if row0 and the first column if col0.

## Why it works
The first row and column are only overwritten with marks after their own original zeros are saved in row0 and col0, and they are fixed last, so no mark is read after it is lost.

## Complexity
O(r·c) time, O(1) extra memory (two flags). Two boolean arrays of size r and c are the simple O(r + c) version.

## Pitfalls
- Zeroing during the first scan spreads zeros that were not there at the start.
- Zeroing the first row or column before pass 2 wipes out the marks.
