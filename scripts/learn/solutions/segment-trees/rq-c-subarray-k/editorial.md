## Intuition
A subarray l … r sums to k exactly when P[r] − P[l − 1] = k, that is P[l − 1] = P[r] − k. So for each r, count how many earlier prefix sums equal P[r] − k. A hash map of "how many times has each prefix sum appeared" answers that in O(1).

## Approach
1. seen = {0: 1} (the empty prefix), p = 0, answer = 0.
2. For each value: p += value; answer += seen[p − k]; then seen[p] += 1.
3. Print the answer.

For `1 2 3 −2 2 1` and k = 3, the prefix sums are 1 3 6 4 6 7; the matches are 3 − 0 ([1, 2]), 6 − 3 ([3]), 6 − 3 ([3, −2, 2]) and 7 − 4 ([2, 1]): 4 subarrays.

## Why it works
Every subarray ending at r corresponds to one earlier prefix P[l − 1]. Counting the earlier prefixes equal to P[r] − k counts exactly the subarrays ending at r with sum k, and every subarray has one end.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- Negative values rule out the sliding window; the hash map handles them.
- Insert p after counting, or a subarray of length 0 would be counted when k = 0.
- The count can reach n²/2 ≈ 2·10¹⁰: use 64 bits.
