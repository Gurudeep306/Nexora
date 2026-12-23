## Intuition
The sum of a[i+1..j] is `P[j] − P[i]` with P the prefix sums. It is divisible by k exactly when P[j] and P[i] leave the same remainder mod k. So count, for each new prefix, how many earlier prefixes share its remainder.

## Approach
`seen[0] = 1` (the empty prefix). `p = 0`. For each x: `p = ((p + x) mod k + k) mod k`; add `seen[p]` to the answer; then `seen[p]++`.

Example: `4 5 0 -2 -3 1`, k = 5 → remainders 4 4 4 2 4 0, plus the empty prefix 0 → pairs: four 4s give 6, two 0s give 1 → 7.

## Why it works
Every subarray is one pair (earlier prefix, later prefix). Each later prefix is matched with exactly the earlier ones that share its remainder, and those are exactly the divisible subarrays ending there.

## Complexity
O(n + k) time and memory with an array of k counts.

## Pitfalls
- Negative values: in C, C++, Java and JavaScript `%` can return a negative remainder. Add k and take `% k` again.
- The answer can reach n(n+1)/2 ≈ 2·10¹⁰: use 64-bit.
- Forgetting `seen[0] = 1` misses every subarray that starts at index 0.
