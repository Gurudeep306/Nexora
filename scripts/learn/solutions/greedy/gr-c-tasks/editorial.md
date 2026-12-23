## Intuition
The most frequent letter decides the shape. If it appears m times, its copies need m − 1 gaps of c units between them: frames of length c + 1. Every other task fits into those gaps; letters that also appear m times add one unit each at the end. If there are more tasks than gap slots, no idle time is needed at all.

## Approach
Count letters. Let m be the largest count and k the number of letters with that count. Print `max(len, (m − 1)·(c + 1) + k)`.

Example `AAABBB 2`: m = 3, k = 2 → (2)(3) + 2 = 8: `A B _ A B _ A B`.

## Why it works
Lower bound: the first and last copy of the top letter are at least (m − 1)(c + 1) apart, and the other k − 1 top letters also need a last copy after the frames start their final round, so at least (m − 1)(c + 1) + k units; and never fewer than the number of tasks. Upper bound: fill the m − 1 frames round-robin by letter, most frequent first; no letter has more than m copies, so no letter lands twice in a frame. Extra tasks widen frames without breaking the gaps, so the larger bound is reached.

## Complexity
$O(n)$ time, $O(1)$ extra space.

## Pitfalls
- c = 0: the answer is simply the length.
- Count every letter tied for the maximum in k.
