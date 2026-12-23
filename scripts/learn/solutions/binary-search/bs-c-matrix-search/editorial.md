## Intuition
When each row continues where the previous one ended, reading the matrix row after row gives one sorted list of r · c values. Index k of that list is the cell at row k / c, column k % c, so an ordinary binary search on k works without building the list.

## Approach
For each query: lo = 0, hi = r · c − 1. While lo ≤ hi: mid = (lo + hi) / 2, v = M[mid / c][mid % c]; if v = x answer YES; if v < x, lo = mid + 1, else hi = mid − 1. If the loop ends, answer NO.

In 1 3 5 7 / 10 11 16 20 / 23 30 34 60, x = 16: mid 5 reads 11, mid 8 reads 23, mid 6 reads 16.

## Why it works
The map k → (k / c, k % c) visits the cells in row-major order, which is sorted by assumption. So the search is exactly binary search on a sorted list.

## Complexity
O(log(r · c)) per query, O(r · c) memory for the matrix.

## Pitfalls
- Use c (the number of columns) in both the division and the remainder.
- Binary searching the first column to pick a row, then the row, also works and has the same cost.
