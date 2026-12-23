## Intuition
For a difference, both pointers walk in the **same** direction. If a[j] − a[i] is too small, j moves right to grow it; if it is too big, i moves right to shrink it.

## Approach
i = 0, j = 1. While j < n:
- if i = j, move j (a pair needs two positions);
- d = a[j] − a[i]: d = k → YES; d < k → j += 1; d > k → i += 1.
Print NO when j runs off the end.

For 1 4 6 9 12 with k = 5: 4 − 1 = 3 small, 6 − 1 = 5: YES.

## Why it works
If a[j] − a[i] < k, then a[j] − a[i′] ≤ a[j] − a[i] < k for every i′ between i and j, so j is too small for every remaining partner: moving j loses nothing. If a[j] − a[i] > k, any later j′ gives an even larger difference with i, so i is finished. Each step moves one pointer forward, so at most 2n steps.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- k = 0 asks for two equal values at different positions: the i = j check prevents pairing a cell with itself.
- k reaches 2·10⁹, and so do differences: 64-bit in C++, Java and C.
