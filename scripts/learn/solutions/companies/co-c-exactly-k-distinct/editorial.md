## Intuition
"Exactly k" does not shrink nicely, but "at most k" does: for each right end, the valid left ends form one block, so a sliding window counts them. Then exactly k = atMost(k) − atMost(k − 1).

## Approach
`atMost(m)`: window [left, right] with counts and `distinct`. Add a[right]; while distinct > m, remove a[left] and move left. Add `right − left + 1` (every start from left to right is fine). Answer `atMost(k) − atMost(k − 1)`.

Example: `1 2 1 2 3`, k = 2 → atMost(2) = 12, atMost(1) = 5 → 7.

## Why it works
A subarray with exactly k values is counted by atMost(k) and not by atMost(k − 1); one with fewer is counted by both and cancels.

## Complexity
O(n) time (two passes), O(n) memory for counts (values are between 1 and n).

## Pitfalls
- The count reaches n(n+1)/2 ≈ 2·10¹⁰: use 64-bit.
- atMost(0) is 0: no non-empty subarray has 0 values.
