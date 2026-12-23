## Intuition
Track where one cell goes. Rotating clockwise, the top row becomes the right column, so the cell at row r, column c moves to row c, column n − 1 − r. Read backwards: the new cell (r, c) comes from the old cell (n − 1 − c, r).

In place, the same move is two simple flips: **transpose** (swap across the main diagonal), then **reverse each row**.

## Approach
Transpose: for r < c swap m[r][c] and m[c][r]. Then reverse every row. Print the grid.

Example: `1 2 3 / 4 5 6 / 7 8 9` → transpose `1 4 7 / 2 5 8 / 3 6 9` → reverse rows `7 4 1 / 8 5 2 / 9 6 3`.

## Why it works
Transposing sends (r, c) to (c, r); reversing a row sends column c' to n − 1 − c'. Together (r, c) → (c, n − 1 − r), exactly the clockwise move.

## Complexity
O(n²) time, O(1) extra memory.

## Pitfalls
- Transposing with both r < c and r > c swaps every pair twice and changes nothing: only loop over one triangle.
- Reversing columns instead of rows gives an anticlockwise turn.
