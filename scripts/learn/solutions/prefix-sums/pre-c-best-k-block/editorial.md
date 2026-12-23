## Intuition
Every block of k consecutive values is a range a[i..i + k − 1], and a range sum is P[i + k] − P[i]. So try every start in O(1) each.

## Approach
Build P, then answer = max over i = 0 … n − k of P[i + k] − P[i].

For 1 12 −5 −6 50 3 with k = 4: blocks sum to 2, 51, 42; the answer is 51.

## Why it works
There are exactly n − k + 1 blocks, one per start i, and the formula gives each block's exact sum.

## Complexity
O(n) time and memory. (A sliding window, adding the new value and removing the old one, does the same in O(1) memory; it is the next chapter but one.)

## Pitfalls
- Start the maximum at the first block (or at −∞), not 0: all values may be negative.
- 64-bit sums.
