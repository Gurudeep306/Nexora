## Intuition
Walk along the first road: X = A + t·(B − A). X is on the second road when C → D → X do not turn, that is cross(X − C, D − C) = 0. That equation is linear in t and gives t = cross(C − A, D − C) / cross(B − A, D − C). Keeping it as a fraction gives an exact answer.

## Approach
1. u = B − A, v = D − C, den = u × v.
2. If den = 0 the directions are parallel. If C is on line AB (u × (C − A) = 0) print `SAME`, otherwise `PARALLEL`.
3. Otherwise num = (C − A) × v, and X = A + (num/den)·u = ((A.x·den + num·u.x) / den, (A.y·den + num·u.y) / den).
4. Reduce each fraction by the gcd, move the sign to the top, and print a whole number when the bottom becomes 1.

Sample: A (0, 1), B (6, 4), C (1, 5), D (5, 0). den = 6·(−5) − 3·4 = −42 and num = 1·(−5) − 4·4 = −21, so t = 1/2 and X = (3, 5/2).

## Why it works
cross(A + t·u − C, v) = cross(A − C, v) + t·cross(u, v). Setting it to 0 gives t = cross(C − A, v) / cross(u, v). When cross(u, v) = 0 the roads are parallel: they are the same road exactly when one point of the second lies on the first.

## Complexity
O(log C) per question for the gcd.

## Pitfalls
- Do not use floating point: 1/3 has no exact decimal form, and the answer must be exact.
- Keep the denominator positive before printing, so −1/2 is printed as `-1/2`, not `1/-2`.
- With coordinates up to 10⁴, numerators reach about 2·10¹³: use 64-bit integers.
