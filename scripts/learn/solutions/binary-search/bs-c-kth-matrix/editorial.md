## Intuition
Positions in this matrix are not ordered, but values are easy to count: the staircase walk tells how many cells are ≤ v in O(r + c). That count only grows with v, so the k-th smallest value is the first v whose count reaches k. Binary search the value, not the position.

## Approach
Search v in [M[0][0], M[r − 1][c − 1]] (the smallest and largest cells) with the first-true template. check(v) = countLE(v) ≥ k, where countLE walks from the bottom-left: if M[i][j] ≤ v, add i + 1 and move right, else move up.

For 1 5 9 / 10 11 13 / 12 13 15 and k = 8: countLE(13) = 8 and countLE(12) = 6, so the answer is 13.

## Why it works
countLE is non-decreasing, and countLE(max) = r · c ≥ k, so the first v with countLE(v) ≥ k exists. It is always a value in the matrix: countLE only increases at cell values, so if v were not a cell value, countLE(v − 1) would be the same and v would not be the first. That first v is exactly the k-th smallest.

## Complexity
O((r + c) log(range)): about 32 walks. O(r · c) memory.

## Pitfalls
- Use lo + (hi − lo) / 2 with negative values; plain (lo + hi) / 2 can overflow 32 bits and rounds differently for negatives in some languages.
- A heap of the row fronts is O(k log r), slower when k is large.
