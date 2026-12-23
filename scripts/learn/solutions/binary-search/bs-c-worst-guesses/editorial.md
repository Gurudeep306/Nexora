## Intuition
Guessing the middle splits the numbers still possible into two halves of nearly equal size. The worst case always lands in the bigger half. Each guess roughly halves the count, so the answer is about log₂ n; the exact value is the number of binary digits of n.

## Approach
Print the bit length of n: the position of its highest set bit, plus one. For 31 (11111 in binary) that is 5; for 32 (100000) it is 6.

## Why it works
Let g(n) be the worst number of guesses on n numbers. A middle guess leaves at most ⌊n / 2⌋ numbers on the bigger side, so g(n) = 1 + g(⌊n / 2⌋) with g(0) = 0. Dropping the last binary digit is exactly ⌊n / 2⌋, so g(n) counts how many digits n has. With k guesses you can cover at most 2ᵏ − 1 numbers (1 + 2 + 4 + …), which matches: 2ᵏ⁻¹ ≤ n ≤ 2ᵏ − 1 needs exactly k.

## Complexity
O(1) per query with a built-in bit count, or O(log n) with a loop. O(1) memory.

## Pitfalls
- n goes up to 10¹⁸: use 64-bit integers (BigInt in JavaScript).
- Do not use floating-point log₂: near powers of two it rounds the wrong way.
- 32 needs 6 guesses, not 5: 2⁵ − 1 = 31 is the most that 5 guesses can cover.
