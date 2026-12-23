## Intuition
Write f(n) = 0 XOR 1 XOR … XOR n. Listing a few values shows a cycle of four: f(n) is n when n mod 4 = 0, 1 when n mod 4 = 1, n + 1 when n mod 4 = 2, and 0 when n mod 4 = 3.

## Approach
XOR undoes itself, so the numbers below l cancel: answer = f(r) XOR f(l − 1).

## Why it works
Every block 4k, 4k + 1, 4k + 2, 4k + 3 XORs to 0 (the top bits cancel in pairs, and 0 ^ 1 ^ 2 ^ 3 = 0 in the low two bits). Only the last partial block is left, which gives the four cases.

## Complexity
$O(1)$ per query.

## Pitfalls
- Looping from l to r is up to 10¹⁸ steps.
- Values reach 10¹⁸: use 64-bit integers, BigInt in JavaScript.
