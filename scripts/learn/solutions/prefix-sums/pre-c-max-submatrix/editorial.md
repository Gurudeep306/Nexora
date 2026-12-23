## Intuition
Fix which rows the rectangle spans, top to bottom. Squash those rows into one row of column sums; the best rectangle in that band is the best contiguous stretch of that row, which Kadane's algorithm finds in one pass.

## Approach
For each top row: reset `col[]` to zeros. For each bottom row from top downwards, add that row into `col[]` (so col[j] is the sum of column j between top and bottom), then run Kadane: `run = max(col[j], run + col[j])`, `best = max(best, run)`.

For the 4 × 5 example the best band is rows 1–3, whose column sums are −9, 4, 15, 10, −2; the best stretch is 4 + 15 + 10 = 29.

## Why it works
Every rectangle has one top row, one bottom row and a column range; for fixed rows its sum is the sum of col[] over that range. Kadane returns the maximum over all column ranges, and the two outer loops try every row pair.

## Complexity
O(R² · C) time (10⁶ steps for R = C = 100), O(C) extra memory. Trying all R²C² rectangles with a 2D prefix table is 10⁸, too slow in most languages.

## Pitfalls
- Kadane must allow an all-negative answer: start `best` at −∞, and `run = max(col[j], run + col[j])` instead of resetting to 0.
- Sums reach 10¹⁰: 64-bit.
