## Intuition
A cell is a star exactly when it is on the border: first or last row, or first or last column. Everything else is a space.

## Approach
For each row i and column j (0-based), print `*` if `i == 0 || i == n−1 || j == 0 || j == n−1`, else a space.

## Why it works
The test is true exactly on the four sides of the square. For n = 1 and n = 2 every cell is on the border, which is the right picture.

## Complexity
O(n²) characters, the size of the output.

## Pitfalls
- Building middle rows as `*` + spaces + `*` breaks for n = 1 (it prints two stars). The cell test has no special case.
