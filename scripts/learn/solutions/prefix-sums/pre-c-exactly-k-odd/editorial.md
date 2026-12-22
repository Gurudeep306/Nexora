## Intuition
Only odd or even matters. Turn each value into 1 (odd) or 0 (even); a stretch has k odd numbers exactly when the 0/1 values in it sum to k. That is "Exactly k ones" again.

## Approach
p = number of odd values seen so far (0 … n). `cnt[v]` counts earlier prefixes equal to v, with cnt[0] = 1. For each value: p += x & 1; if p ≥ k add cnt[p − k]; cnt[p] += 1.

For 1 1 2 1 1 with k = 3: odd-count prefixes 0 1 2 2 3 4: pairs differing by 3 are (0, 3) and (1, 4): 2.

## Why it works
The number of odd values in a[i..j − 1] is p[j] − p[i]. Counting, for every j, the earlier i with p[i] = p[j] − k counts every valid stretch exactly once.

## Complexity
O(n) time and memory.

## Pitfalls
- `x % 2 == 1` is fine here because values are positive; for negatives use `x & 1` or `x % 2 != 0`.
- 64-bit count.
