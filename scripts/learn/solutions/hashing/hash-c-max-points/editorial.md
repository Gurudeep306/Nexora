## Intuition
Every line through a fixed point P is determined by its **direction**. So fix P, group the other points by the direction from P, and the biggest group plus P is the best line through P. Try every P.

The key must be exact. Floating slopes like dy/dx lose precision and break for vertical lines. Instead reduce (dx, dy) by g = gcd(|dx|, |dy|) and fix the sign so that (2, 4), (1, 2) and (−1, −2) all become (1, 2).

## Approach
For each P:
1. For every other point Q: dx = Qx − Px, dy = Qy − Py; divide both by their gcd; if dx < 0, or dx = 0 and dy < 0, negate both.
2. Count the keys; best = max(best, 1 + largest count).

With n ≤ 2 the answer is n.

## Why it works
Two points Q, R are on one line with P exactly when (Q − P) and (R − P) are parallel, which is exactly when their reduced, sign-fixed directions are equal. The best line contains some point P, and it is found when that P is fixed.

## Complexity
O(n² log C) time for the gcds, O(n) memory per point.

## Pitfalls
- Floating-point slopes: 1/3 and 333/1000 can look equal or unequal by luck.
- Without the sign fix, (1, 2) and (−1, −2) land in different groups though they are the same line.
- Vertical lines: dx = 0 gives key (0, 1) after the fix, no division by zero.
