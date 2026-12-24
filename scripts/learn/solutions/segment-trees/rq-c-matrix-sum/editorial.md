## Intuition
Prefix sums work in two dimensions too. Let P[i][j] be the sum of the rectangle from (1, 1) to (i, j). Any rectangle is then a big corner rectangle with two strips removed and one small corner added back, because it was removed twice.

## Approach
1. P[i][j] = g[i][j] + P[i − 1][j] + P[i][j − 1] − P[i − 1][j − 1], with zeros on row 0 and column 0.
2. For r1 c1 r2 c2, print P[r2][c2] − P[r1 − 1][c2] − P[r2][c1 − 1] + P[r1 − 1][c1 − 1].

In the sample grid 1…9, the query (2, 2, 3, 3) is 45 − 6 − 12 + 1 = 28 = 5 + 6 + 8 + 9.

## Why it works
P[r2][c2] counts every cell up to (r2, c2). Subtracting the rows above r1 and the columns left of c1 removes the corner block above-left twice, so it is added back once (inclusion–exclusion). Each cell inside the rectangle is counted exactly once.

## Complexity
O(n·m + q) time and O(n·m) memory.

## Pitfalls
- Sums reach 10⁶ × 10⁶ = 10¹²: use 64-bit integers.
- Store P with one extra row and column so the formulas need no special cases.
