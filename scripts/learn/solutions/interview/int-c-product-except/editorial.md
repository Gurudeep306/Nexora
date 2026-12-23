## Intuition
Dividing the total product by a[i] fails on zeros, and modular division needs an inverse that 0 does not have. Instead split "everything except a[i]" into two parts: **everything to the left** times **everything to the right**.

## Approach
1. Prefix products: `pre[i]` = a[0]·…·a[i−1] (mod M), with `pre[0] = 1`.
2. Walk from the right with a running suffix product `suf` (starting at 1): `out[i] = pre[i] · suf`, then `suf = suf · a[i]`.
3. Reduce every value into [0, M): a negative a[i] becomes a[i] mod M first.

Example: `1 2 3 4` → left products `1 1 2 6`, right products `24 12 4 1`, answers `24 12 8 6`.

## Why it works
The product of all values except a[i] is exactly (product of a[0..i−1]) × (product of a[i+1..n−1]); both are computed without ever touching a[i]. Taking everything modulo M at each step keeps numbers small and gives the same remainder as the full product.

## Complexity
O(n) time, O(n) memory for the answers (the suffix is one variable).

## Pitfalls
- Negative values: in C++, Java, C and JavaScript `%` keeps the sign. Normalise with `((x % M) + M) % M`.
- Products of two values below M reach 10¹⁸: use 64-bit, and in JavaScript use BigInt or split the multiplication, because doubles lose precision beyond 2⁵³.
