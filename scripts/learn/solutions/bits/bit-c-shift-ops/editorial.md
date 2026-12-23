## Intuition
Shifting left by one appends a 0 at the right end, which doubles a binary number, just as appending a 0 multiplies a decimal number by 10. Shifting right drops the last digit, which halves and rounds down.

## Approach
Print `x << k` and `x >> k`.

## Complexity
$O(1)$ per query.

## Pitfalls
- 10⁹ · 2³⁰ ≈ 10¹⁸ overflows 32 bits: shift a 64-bit value (`(long long)x << k`, `(long) x << k`). In JavaScript, `<<` works on 32 bits; use BigInt.
