## Intuition
Pick the origin O. Each edge P_i → P_(i+1) with O makes a triangle whose signed area is cross(P_i, P_(i+1)) / 2. Adding them up, the parts outside the polygon cancel and the inside is counted once. That is the shoelace formula, and with whole-number corners twice the area is a whole number, so the answer is exact.

## Approach
1. s = Σ (x_i·y_(i+1) − x_(i+1)·y_i), going round with i + 1 taken mod n.
2. s is twice the signed area: positive for counter-clockwise order, negative for clockwise. Take |s|.
3. Print |s| / 2, adding `.5` when |s| is odd.

Sample 1: the terms are 1, 25, 10, 4, −2, so s = 38 and the area is 19. Sample 2: the terms are 0, −3, 0, so s = −3 (clockwise) and the area is 1.5.

## Why it works
For a point inside the polygon, the edges in front of it (seen from O) cover it once more counter-clockwise than clockwise; for a point outside, equally often both ways. So the signed triangles add up to the polygon's area exactly once. This is Green's theorem for straight edges.

## Complexity
O(n) time, O(n) memory.

## Pitfalls
- Wrap round: the last edge goes from P_(n−1) back to P_0.
- The sum can be negative: take the absolute value at the end, not term by term.
- Twice the area may be odd. Print `.5` exactly instead of dividing in floating point.
