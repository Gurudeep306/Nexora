## Intuition
The last move into a cell comes from above or from the left. So paths(cell) = paths(above) + paths(left), and a blocked cell has 0 paths. Filling row by row, one array of the current row is enough.

## Approach
`dp[0] = 1` if the start is free. For each row, for each column j: if blocked, `dp[j] = 0`; else if j > 0, `dp[j] = dp[j] + dp[j−1]` (old dp[j] is the cell above, new dp[j−1] the cell to the left). Print `dp[c−1]` mod 10⁹ + 7.

Example: the 3×3 grid with the centre blocked → 2 paths (around the top-right, around the bottom-left).

## Why it works
Paths into a cell split by their last move into two groups that do not overlap, each counted by a neighbour.

## Complexity
O(r·c) time, O(c) memory.

## Pitfalls
- A blocked start or end gives 0.
- In the first row and column there is only one way in; the single array handles it because the missing neighbour adds nothing.
