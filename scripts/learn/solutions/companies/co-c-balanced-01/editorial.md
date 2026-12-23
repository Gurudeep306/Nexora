## Intuition
Count a 1 as +1 and a 0 as −1. A subarray is balanced exactly when its sum is 0, which means the running sum is the same at both of its ends. For the longest one, pair each running sum with the *first* place it appeared.

## Approach
`first[0] = −1`. Running sum p. At index i: update p; if p was seen before at `first[p]`, a balanced subarray of length `i − first[p]` ends here; otherwise record `first[p] = i`. Running sums lie in [−n, n], so an array shifted by n works.

## Why it works
Equal running sums at positions j < i mean a[j+1..i] sums to 0. Using the earliest j gives the longest such subarray ending at i, and every end i is tried.

## Complexity
O(n) time and memory.

## Pitfalls
- Overwriting `first[p]` with later indices makes the subarrays shorter, not longer.
- Forgetting `first[0] = −1` misses balanced subarrays that start at index 0.
