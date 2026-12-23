## Intuition
This is a direct simulation of the lesson's bubble sort, stopped after k passes. With n ≤ 1000, k passes cost at most about n²/2 = 5·10⁵ comparisons.

## Approach
For i = 0 … min(k, n − 1) − 1: for j = 0 … n − 2 − i, swap a[j] and a[j + 1] if a[j] > a[j + 1]. Print the array.

For 5 1 4 2 8 3 with k = 2: pass 1 gives 1 4 2 5 3 8, pass 2 gives 1 2 4 3 5 8.

## Why it works
It is the algorithm itself. After pass i the last i cells are final, so each later pass can stop one cell earlier without changing the result, and passes after n − 1 would do nothing.

## Complexity
O(n · k) time, O(1) extra memory.

## Pitfalls
- Shrink the inner loop by i, or a pass beyond n − 1 would read past the end in some languages.
- There is no early exit here, but adding one would not change the output.
