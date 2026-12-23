## Intuition
Comparing every row with every column costs n³ = 2.7·10⁷ element checks. Instead, count the rows themselves in a map (a whole row is the key); then each column looks up how many rows equal it.

## Approach
1. `rows[row] += 1` for every row (key = the row's list of values).
2. For each column c, build its list top to bottom and add `rows[column]` to the answer.

For [[3,2,1],[1,7,6],[2,7,7]]: column 1 is (2, 7, 7), equal to row 2: answer 1.

## Why it works
Each pair (r, c) with equal row and column is counted once, when column c looks up how many rows equal it (row r among them).

## Complexity
O(n²) expected time for hashing all rows and columns (each key costs O(n)), O(n²) memory.

## Pitfalls
- Equal rows: two identical rows both match a column, so store counts, not a set.
- A key made by gluing numbers without separators ("1 23" and "12 3" both become "123") merges different rows.
