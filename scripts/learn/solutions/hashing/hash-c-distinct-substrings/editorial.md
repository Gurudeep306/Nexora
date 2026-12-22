## Intuition
Storing every window of length k costs O(n·k). Instead, give each window a **number** (its polynomial hash) and count distinct numbers. The trick is that the hash of the next window can be computed from the previous one in O(1): remove the outgoing letter's contribution, shift, add the new letter.

## Approach
Use h = (h·B + c) mod M. When the window slides, the letter leaving was multiplied by B^k after the shift, so subtract `out · B^k`:

1. Precompute P = B^k mod M.
2. For each position i: h = (h·B + s[i]) mod M; if i ≥ k, h = (h − s[i−k]·P) mod M.
3. Once i ≥ k − 1, insert h into a set.

To make an accidental collision practically impossible, compute two hashes with different (B, M) pairs (131 mod 10⁹+7 and 137 mod 998244353) and insert the **pair**.

## Why it works
After step 2 the value equals the hash of s[i−k+1..i] exactly (the subtraction removes the term of the letter that left). Equal substrings always have equal pairs; two different substrings share both hashes with probability about 1/(M₁M₂) ≈ 10⁻¹⁸ per pair, and there are fewer than n² / 2 = 5·10⁹ pairs.

## Complexity
O(n) hashing plus O(n) expected set operations, O(n) memory.

## Pitfalls
- In C/C++/Java the subtraction can go negative: add M before taking `% M`.
- In JavaScript every product here (h·131, letter·P) stays below 2⁵³, so it is exact; but packing the pair as h₁·2³⁰ + h₂ would pass 2⁵³ and silently merge different pairs. Use a string key or two levels of maps.
- A single 32-bit hash is not safe: with 10⁵ windows a collision is likely (birthday paradox).
