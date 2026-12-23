## Intuition
With negative values a sliding window fails (adding a value can lower the sum). Prefix sums work instead: the subarray a[i+1..j] sums to k when `P[j] − P[i] = k`. For the longest one ending at j, use the earliest i with `P[i] = P[j] − k`.

## Approach
`first = {0: −1}`. Running sum p. At index j: if `p − k` is in first, update the best with `j − first[p − k]`; then store `first[p]` only if p is new.

In C, without a hash map: list every prefix sum with its index, sort by (sum, index) to find each sum's earliest index, then binary search `P[j] − k` for each j.

Example: `1 −1 5 −2 3`, k = 3 → `1 −1 5 −2` → 4.

## Why it works
Every subarray is a pair of prefixes; for each end, the earliest matching start gives the longest one.

## Complexity
O(n) expected with hashing; O(n log n) with sorting.

## Pitfalls
- Overwriting first[p] with a later index shortens the answer.
- A sliding window is only correct when all values are positive.
