## Intuition
At a corner the rider arrives along a = P[i] − P[i−1] and leaves along b = P[i+1] − P[i]. The sign of the cross product a × b says which way b points compared with a: counter-clockwise (a left turn), clockwise (a right turn) or along the same line.

## Approach
1. For each inner point i, compute c = a.x·b.y − a.y·b.x with the two vectors above.
2. Write `L` if c > 0, `R` if c < 0 and `S` if c = 0.

Sample: at (3, 1), a = (3, 1) and b = (1, 3): c = 9 − 1 = 8, so `L`. At (4, 4), a = (1, 3) and b = (2, 1): c = 1 − 6 = −5, so `R`.

## Why it works
a × b = |a||b| sin θ, where θ is the angle turned from a to b. It is positive for a counter-clockwise turn (0 < θ < 180°), negative for a clockwise one, and zero when b is along a's line: going straight on, or turning right back.

## Complexity
O(n) time, O(n) memory for the points.

## Pitfalls
- Use the two edge vectors, not the points themselves.
- Turning back (P[i+1] on the line behind) also gives 0, which the statement counts as `S`.
- Each product can reach 4·10¹⁴: use 64-bit integers.
