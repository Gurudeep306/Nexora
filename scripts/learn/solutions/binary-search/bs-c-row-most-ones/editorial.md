## Intuition
Each row is 0s then 1s, so a row's count of 1s is c minus the index of its first 1. Binary search per row works, but a staircase does better: keep a column pointer j that only moves left. A row beats the best so far only if it has a 1 left of j.

## Approach
Start with j = c (no 1 seen yet), best = 0, row = −1. For each row i from top to bottom: while j > 0 and M[i][j − 1] = 1, move j left and record row = i, best = c − j. Print row and best.

For 0 1 1 1 / 0 0 1 1 / 1 1 1 1 / 0 0 0 0: row 0 moves j to 1 (3 ones), row 1 cannot move, row 2 moves j to 0 (4 ones). The answer is 2 4.

## Why it works
j always marks the first 1 of the best row so far. A later row has more 1s only if its first 1 is left of j, which is exactly when M[i][j − 1] = 1. Ties do not move j, so the earliest row with the most 1s is kept. j moves left at most c times in total and each row is looked at once more, so the walk is O(r + c).

## Complexity
O(r + c) for the walk (reading the input is O(r · c)). O(r · c) memory for the matrix, or O(c) if read row by row.

## Pitfalls
- With no 1s anywhere, print −1 0.
- On ties keep the smaller row index: move j only on a strict improvement.
