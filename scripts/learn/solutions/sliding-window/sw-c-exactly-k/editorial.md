## Intuition
"Exactly k distinct" has no shrink rule: a window with too few distinct values can grow into one with too many. "At most k" does have one, and every window with exactly k distinct values is counted by atMost(k) but not by atMost(k − 1).

## Approach
atMost(k): the counting window with a count per value: add a[r], shrink while more than k distinct values, add r − l + 1. The answer is atMost(k) − atMost(k − 1).

For 1 2 1 2 3 with k = 2: atMost(2) = 12 and atMost(1) = 5, so 7.

## Why it works
For each r, the at-most window counts exactly the subarrays ending at r with at most k distinct values (the rule is monotone). Subtracting the ones with at most k − 1 leaves exactly those with k.

## Complexity
O(n) per pass with a hash map (or with values compressed into an array), two passes.

## Pitfalls
- atMost(0) is 0: handle k − 1 = 0 without breaking the loop.
- Counts reach 2·10¹⁰: 64-bit.
