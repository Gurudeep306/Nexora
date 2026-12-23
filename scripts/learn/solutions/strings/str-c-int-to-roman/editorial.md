## Intuition
Treat the subtractive pairs as symbols of their own: M 1000, CM 900, D 500, CD 400, C 100, XC 90, L 50, XL 40, X 10, IX 9, V 5, IV 4, I 1. Then greedily take the largest symbol that still fits.

## Approach
Walk the 13 symbols from largest to smallest; while `n ≥ value`, write the symbol and subtract its value.

Example 1994: M (994), CM (94), XC (4), IV (0) → `MCMXCIV`.

## Why it works
With the pairs included, the table works like coins where greedy is optimal, and the greedy choice produces exactly the standard spelling: each decimal digit is written with the symbols of its place.

## Complexity
Time $O(1)$: at most 15 symbols for n ≤ 3999.

## Pitfalls
- Without the pairs in the table you get `IIII` instead of `IV`.
