## Intuition
Each row is a sorted list, so the matrix is n sorted lists. Merging them with a heap of row fronts hands out values in increasing order; the k-th value handed out is the answer. (The sorted columns are not even needed for this method.)

## Approach
1. Push (m[i][0], i, 0) for every row i.
2. Pop k − 1 times; after popping (v, i, j), push (m[i][j+1], i, j + 1) if the row continues.
3. The top of the heap is the k-th smallest.

For the sample, the values come out 1, 5, 9, 10, 11, 12, 13, 13: the 8th is 13.

## Why it works
k-way merge invariant: the heap holds the first unused value of every row, so each pop returns the smallest unused value. After k − 1 pops, the top is the k-th smallest.

## Complexity
O(n + k log n) time, O(n) memory. (Binary search on the answer, counting values ≤ x with a staircase walk, is O(n log(range)) and uses the sorted columns.)

## Pitfalls
- Count repeated values separately.
- Pop k − 1 times and read the top, or pop k times and keep the last popped value: not k times and read the top.
