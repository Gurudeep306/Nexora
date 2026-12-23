## Intuition
With prefix sums P, a subarray (i, j] has sum `P[j] − P[i]`. For each right end j we want the latest start i with `P[i] ≤ P[j] − k`. Two observations cut the candidates down:
- If a start i has already produced an answer, any later j would give a longer subarray from it: drop it.
- If a later start has a prefix sum ≤ an earlier one, the earlier start is worse in both ways (longer and smaller sum): drop the earlier one.

## Approach
Compute P[0..n]. Keep a deque of indices with **increasing** P values. For each j from 0 to n:
1. While `P[j] − P[front] ≥ k`: record `j − front` and pop the front.
2. While `P[back] ≥ P[j]`: pop the back.
3. Push j at the back.
Print the best length, or −1.

## Why it works
Step 1 pops a start once it has found its shortest partner: every later j is farther away. Step 2 pops starts that a newer start beats on both length and sum. What stays in the deque has increasing P, so the starts that satisfy the sum condition are all at the front.

## Complexity
Every index enters and leaves the deque once: $O(n)$ time and $O(n)$ memory.

## Pitfalls
- Negative numbers break the plain two-pointer sliding window: growing the window can lower the sum.
- Prefix sums reach 2·10¹⁰: use 64-bit integers.
- Include P[0] = 0 so a subarray starting at index 0 is found.
