## Intuition
A string hash must depend on every letter **and its position**. Treat the word as a number written in base 31, with digits a = 1 … z = 26. Taking the remainder mod 10⁹ + 7 at every step keeps the numbers small without changing the final remainder.

## Approach
For each word: `h = 0`, then for each letter `h = (h * 31 + value) % MOD`. This is Horner's rule for the polynomial w₀·31^(L−1) + … + w_(L−1).

"cab": h = 3, then 3·31 + 1 = 94, then 94·31 + 2 = 2916.

## Why it works
(a·b + c) mod M = ((a mod M)·b + c) mod M, so reducing after every step gives the same result as computing the huge number and reducing once.

## Complexity
O(total length) time, O(1) extra memory per word.

## Pitfalls
- `h * 31` with h < 10⁹ + 7 is up to about 3.1·10¹⁰: it overflows 32-bit integers, so use 64-bit (`long long`, `long`). In JavaScript it is still below 2⁵³, so plain numbers are exact.
- The letter value is `c - 'a' + 1`, not the ASCII code.
