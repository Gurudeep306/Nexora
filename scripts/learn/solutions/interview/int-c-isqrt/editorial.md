## Intuition
`sqrt(x)` in floating point looks right, but a double has 53 bits of precision and x has up to 60: near perfect squares the rounded root can be off by one (for x = 10¹⁸ − 1 it may say 10⁹). The safe answer is defined by integers: the largest r with r·r ≤ x. Either binary search for it, or take the floating-point guess and **correct it with integer checks**.

## Approach
1. r = ⌊sqrt(x)⌋ from floating point (a good guess).
2. While r·r > x, decrease r. While (r + 1)·(r + 1) ≤ x, increase r.

Each loop runs at most a step or two. Binary search over [0, 10⁹ + 1] with the test `mid·mid ≤ x` is an equally good answer.

## Why it works
After the two loops, r·r ≤ x < (r + 1)², which is the definition of ⌊√x⌋. The products stay below about 1.000000002·10¹⁸, inside a signed 64-bit integer.

## Complexity
O(1) per query (or O(log x) with binary search).

## Pitfalls
- Trusting `(long long)sqrt(x)` alone fails some of the hidden tests.
- In binary search, `mid * mid` with mid up to 10¹⁸ overflows: keep hi near 10⁹, or compare `mid <= x / mid`.
- In JavaScript, numbers above 2⁵³ are not exact: use BigInt.
