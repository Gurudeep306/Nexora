## Intuition
With only 0s and 1s, the sum of a window is monotone in its length, so "sum at most g" can be counted by a window. Sum exactly g is at most g minus at most g − 1.

## Approach
atMost(g) = the counting window: add a[r], shrink while the sum exceeds g, add r − l + 1. atMost(−1) = 0. Print atMost(g) − atMost(g − 1).

For 1 0 1 0 1 with g = 2: atMost(2) = 14 and atMost(1) = 10, so 4 subarrays: 1 0 1, 1 0 1 0, 0 1 0 1 and 1 0 1.

## Why it works
Each window count is exact by the usual argument (values are non-negative, so shorter windows ending at r have smaller sums). Subarrays with sum exactly g are those counted in the first pass but not the second.

## Complexity
O(n) time, O(1) memory, two passes.

## Pitfalls
- g = 0 counts runs of zeros: atMost(−1) must return 0.
- The count reaches 2·10¹⁰ for long runs of zeros: 64-bit.
