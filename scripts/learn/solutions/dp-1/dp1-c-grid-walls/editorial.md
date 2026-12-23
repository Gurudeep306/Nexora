## Intuition
The same table as the open grid, with one change: a wall cell has no routes into it, so it holds 0. Its neighbours then add 0 from that side, which is exactly "you cannot come through here".

## Approach
One row of counts. Start `row[0] = 1` if the corner is free, else 0, and the rest 0. For each grid row, left to right: if the cell is `#`, set `row[c] = 0`; otherwise, for c > 0, `row[c] += row[c − 1]`. Print the last cell mod $10^9 + 7$.

The 4 × 4 sample fills as 1 1 1 1 / 1 0 1 2 / 1 1 2 0 / 1 2 4 4. Answer 4.

## Why it works
Routes through free cells into (r, c) end with a move from above or from the left; a wall contributes nothing on either side because its count is 0. The top row and left column need no special case: cells after a wall in them get 0 from the only side they have.

## Complexity
$O(r \cdot c)$ time, $O(c)$ memory.

## Pitfalls
- A top-row cell after a wall is 0, not 1: start the row at 0 and let the additions build it.
- If either corner is a wall, the answer is 0.
