## Intuition
The last move into cell (r, c) came from above, (r − 1, c), or from the left, (r, c − 1). Routes of the two kinds are different, so `paths[r][c] = paths[r − 1][c] + paths[r][c − 1]`. The top row and left column have only one way in: 1 route each.

## Approach
Keep one row. Start it as all 1s (the top row). For each next row, go left to right: `row[c] += row[c − 1]`. Before the update `row[c]` holds the cell above; `row[c − 1]` already holds the cell on the left. Print `row[last]` mod $10^9 + 7$.

3 × 3: rows 1 1 1 → 1 2 3 → 1 3 6.

## Why it works
Each route has exactly one last move, so the split is exact, and the row order fills both inputs of a cell before the cell. The one-row trick works because a cell only needs the row above and the current row.

## Complexity
$O(r \cdot c)$ time, $O(c)$ memory. (The answer is also the binomial C(r + c − 2, r − 1), but the table generalises to walls and costs.)

## Pitfalls
- Base cases: the first row and column are 1, not 0.
- Take the remainder at each addition; the true number has hundreds of digits.
