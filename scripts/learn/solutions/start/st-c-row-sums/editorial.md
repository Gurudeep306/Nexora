## Intuition
A grid arrives row by row. Keep one running total per row and print it when the row ends; you never need to store the grid.

## Approach
Read n and m. For each row: add its m values into a 64-bit `s`, print `s`.

## Why it works
Values arrive in row order, so the first m values belong to row 1, the next m to row 2, and so on.

## Complexity
$O(n \cdot m)$ time, $O(1)$ extra space.

## Pitfalls
- A row of 300 values up to $10^9$ sums to $3\cdot10^{11}$: 64-bit.
- Reset the total for each row.
