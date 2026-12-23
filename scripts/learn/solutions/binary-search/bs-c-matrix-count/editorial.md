## Intuition
Walk from the bottom-left corner. If M[i][j] ≤ x, then every cell above it in column j is also ≤ x: count all i + 1 of them at once and move right. If M[i][j] > x, row i has nothing more to give from here on, so move up.

## Approach
For each query: i = r − 1, j = 0, count = 0. While i ≥ 0 and j < c: if M[i][j] ≤ x, count += i + 1 and j++; else i−−. Print count.

In 1 5 9 10 / 3 7 11 13 / 6 12 14 15 / 8 13 16 20 with x = 8: column 0 adds 4, column 1 adds 2 (5 and 7), then 9 > 8 in every remaining row: 6 cells.

## Why it works
As j moves right, the number of cells ≤ x in column j can only shrink (each column's boundary row is at or above the previous one), so i only moves up. At column j, i stops at the last row whose value is ≤ x, and i + 1 cells of that column are counted. Every column is visited once with the correct count.

## Complexity
O(r + c) per query, O(r · c) memory.

## Pitfalls
- Count i + 1, not i: rows are numbered from 0.
- Binary searching each row costs O(r log c) per query: also correct but slower.
