## Intuition
y has no bit in common with x exactly when y fits inside the complement of x, `~x` (16 bits). So the question becomes: for a mask S, what is the largest list value inside S? That is the SOS DP again, with max instead of sum.

## Approach
- `W[S] = S` if S is in the list, else −1.
- For each bit b, for each mask S with bit b: `W[S] = max(W[S], W[S − bit b])`.
- For each list value x, print `W[65535 XOR x]`.

In the first sample: 90 = 1011010₂, and the largest value with no common bit is 36 = 0100100₂. For 1, the best is 90.

## Why it works
After the passes, `W[S]` is the max over every list value y with y ⊆ S, by the same argument as the sum version: each subset of S is reached by switching its missing bits off one bit at a time, and max, like sum, can be combined in any grouping. y ⊆ ~x is the same as x AND y = 0. If x ≠ 0, x itself is not inside ~x, so it never answers itself; if x = 0, ~x is everything and 0 may answer itself, which the statement allows.

## Complexity
$O(B \cdot 2^B + n)$ with B = 16.

## Pitfalls
- Use the 16-bit complement `65535 XOR x`, not `~x`, which is negative.
- Start empty masks at −1, so "none" prints −1.
