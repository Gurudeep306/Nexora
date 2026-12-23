## Intuition
Two passes of the digit loop: the first counts the digits k, the second adds each digit to the power k.

## Approach
Count k. Then for each digit d add d^k (a small loop of k multiplications). Print YES if the total equals n.

Example: 153 has k = 3: 1 + 125 + 27 = 153 → YES.

## Why it works
This is the definition computed directly. The largest possible total for n ≤ 10⁹ is 10 · 9¹⁰ ≈ 3.5·10¹⁰, which fits in 64 bits.

## Complexity
O(k²) multiplications with k ≤ 10: constant.

## Pitfalls
- Using the cube for every number: the power is the digit count, not always 3 (9474 = 9⁴ + 4⁴ + 7⁴ + 4⁴).
- `pow()` on doubles can round 5³ to 124.999…: multiply integers instead.
