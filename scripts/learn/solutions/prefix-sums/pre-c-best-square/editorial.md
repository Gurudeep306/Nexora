## Intuition
With a 2D prefix table, any rectangle's sum costs four lookups. A k × k square is a rectangle, so try every top-left corner.

## Approach
1. P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] − P[i][j].
2. For every top-left (i, j) with i + k ≤ R and j + k ≤ C: sum = P[i + k][j + k] − P[i][j + k] − P[i + k][j] + P[i][j]. Keep the maximum.

For the 3 × 4 example with k = 2 the squares sum to 14, 10, 10, 14, 11, 6: the best is 14.

## Why it works
P[a][b] is the sum of the top-left a × b block. Subtracting the strip above and the strip to the left removes everything outside the square, and adding P[i][j] back restores the corner removed twice (inclusion–exclusion).

## Complexity
O(R · C) time and memory.

## Pitfalls
- All values may be negative: start the maximum at −∞ or at the first square, not 0.
- A square can sum to 2.5·10¹¹: 64-bit.
