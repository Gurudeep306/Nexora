## Intuition
A trailing zero of n! comes from a factor 10 = 2 · 5, and 5s are the rarer factor. So the count is z(n) = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + … This count never decreases as n grows, so "z(n) ≥ k?" flips from no to yes once: binary search the first yes.

## Approach
Search n in [0, 5k] (z(5k) ≥ k, since already ⌊5k/5⌋ = k). Use the first-true template with the check z(mid) ≥ k, computing z by dividing by 5 repeatedly.

For k = 6: z(24) = 4, z(25) = 6, so the answer is 25. Note that no n gives exactly 5 zeros; for k = 5 the answer is also 25.

## Why it works
z is non-decreasing, so the yes answers form a suffix of [0, 5k], and the template finds its first element. The upper end 5k is always a yes, so the answer lies inside the range.

## Complexity
About log₂(5·10¹²) ≈ 43 steps per query, each O(log₅ n) ≈ 19 divisions. O(1) memory.

## Pitfalls
- 5k reaches 5·10¹²: use 64-bit integers.
- z(n) jumps by more than 1 at multiples of 25, so "exactly k zeros" may have no answer; the problem asks for at least k.
