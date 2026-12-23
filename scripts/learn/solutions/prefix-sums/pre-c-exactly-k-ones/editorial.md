## Intuition
The number of ones in a[i..j − 1] is P[j] − P[i]. We want P[j] − P[i] = k, i.e. P[i] = P[j] − k: the "subarray sum equals k" pattern. Since every prefix is between 0 and n, a plain count array replaces the hash map.

## Approach
`cnt[v]` = how many earlier prefixes equal v, starting with cnt[0] = 1. For each new prefix p: if p ≥ k add cnt[p − k] to the answer; then cnt[p] += 1.

For 1 0 1 0 1 with k = 2: prefixes 0 1 1 2 2 3: pairs with difference 2 are (0, 2), (0, 2), (1, 3), (1, 3): 4.

## Why it works
Each subarray corresponds to exactly one pair i < j of prefix positions, and it has k ones exactly when the prefixes differ by k. The loop counts, for each right end j, all matching left ends i < j.

## Complexity
O(n) time and memory.

## Pitfalls
- k = 0 counts the all-zero stretches; the same code handles it (cnt[p] before adding p itself).
- The count reaches n(n + 1)/2: 64-bit.
