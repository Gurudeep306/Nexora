## Intuition
Here rows and columns are sorted separately, so the matrix is not one sorted list. Start at the top-right corner: moving left makes values smaller and moving down makes them bigger. One comparison rules out a whole column or a whole row.

## Approach
For each query: i = 0, j = c − 1. While i < r and j ≥ 0: if M[i][j] = x, answer YES. If M[i][j] > x, every value below it in column j is even bigger, so j−−. Otherwise every value left of it in row i is even smaller, so i++. If the walk leaves the matrix, answer NO.

In 1 4 7 11 / 2 5 8 12 / 3 6 9 16 / 10 13 14 17 with x = 9: 11 > 9 go left, 7 < 9 go down, 8 < 9 go down, 9 found.

## Why it works
Invariant: x, if present, is in rows i … r − 1 and columns 0 … j. Dropping column j when M[i][j] > x is safe because rows above i were already dropped and the rest of the column is ≥ M[i][j]. Dropping row i when M[i][j] < x is safe because columns after j were dropped and the rest of the row is ≤ M[i][j].

## Complexity
O(r + c) per query, O(r · c) memory.

## Pitfalls
- Starting at the top-left fails: both moves increase the value, so nothing can be ruled out.
- Binary searching every row costs O(r log c), slower when r and c are similar.
