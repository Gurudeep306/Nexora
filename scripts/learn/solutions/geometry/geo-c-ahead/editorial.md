## Intuition
"Ahead" means less than 90° from the way you face. The dot product u·v = |u||v| cos θ has the same sign as cos θ, so its sign alone answers the question: positive ahead, negative behind, zero exactly to the side. No angle and no square root is needed.

## Approach
1. The direction you face is u = D − O.
2. For each point P, take v = P − O and compute u·v = u.x·v.x + u.y·v.y.
3. Print `AHEAD` if it is positive, `BEHIND` if negative, `SIDE` if zero.

Sample: u = (3, 1). For P = (4, 6), v = (1, 3) and u·v = 6, so ahead. For P = (1, 6), v = (−2, 3) and u·v = −3, so behind. P = O gives v = (0, 0), a dot product of 0: `SIDE`.

## Why it works
cos θ is positive for θ < 90°, zero at 90° and negative beyond, and |u||v| > 0 whenever P ≠ O. So the sign of u·v is the sign of cos θ.

## Complexity
O(1) per point, O(q) in all, with whole numbers only.

## Pitfalls
- Measure from O: use P − O, not P itself.
- Each product can reach (2·10⁷)², more than 32 bits hold: use 64-bit integers.
- Never compute the angle with `atan2` and compare with 90°: rounding gets the exact `SIDE` cases wrong.
