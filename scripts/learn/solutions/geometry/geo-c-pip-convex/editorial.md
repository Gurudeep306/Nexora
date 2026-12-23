## Intuition
Ray casting costs O(n) per guest: 10¹⁰ steps in all. A convex polygon has more structure. Seen from corner P_0, the other corners are already sorted by angle, so they cut the polygon into a fan of triangles P_0, P_i, P_(i+1). Binary search finds the one triangle whose wedge holds the guest, and one more orientation test finishes.

## Approach
1. If Q is right of P_0 → P_1 or left of P_0 → P_(n−1), it is outside the fan's wedge: `OUTSIDE`.
2. Binary search the largest i in [1, n − 2] with orient(P_0, P_i, Q) ≥ 0. Q lies in the wedge between rays P_0P_i and P_0P_(i+1).
3. Let w = orient(P_i, P_(i+1), Q), the side of the far edge. w &lt; 0: `OUTSIDE`. w = 0: on that edge, `BOUNDARY`.
4. w &gt; 0 is inside the triangle, unless Q lies on the polygon's edge P_0P_1 (i = 1 and the first orientation was 0) or P_0P_(n−1) (i = n − 2 and the last was 0): then `BOUNDARY`.

Sample: for Q = (2, 2) the orientations with P_1, P_2, P_3 are 8, 6 and −6, so the wedge is P_0, P_2 = (6, 3), P_3 = (3, 6), and the far edge has Q on its left: `INSIDE`. For Q = (2, 0), the first orientation is 0 and Q is on P_0P_1: `BOUNDARY`.

## Why it works
For a convex polygon listed counter-clockwise, orient(P_0, P_i, Q) ≥ 0 is true for a prefix of i and false after it (the rays turn steadily), so binary search applies. Inside the wedge, Q is in the polygon exactly when it is in the triangle P_0, P_i, P_(i+1), whose two sides at P_0 are already known to have Q on the right side; only the far edge remains.

## Complexity
O(log n) per guest, O(n + q log n) in all.

## Pitfalls
- The binary search needs the corners counter-clockwise; a clockwise input must be reversed first.
- The two edges at P_0 belong to the polygon's boundary, but the diagonals P_0P_i inside do not: only i = 1 and i = n − 2 can make a 0 orientation into `BOUNDARY`.
- Search for the last i with orientation ≥ 0, not > 0, so a guest on a diagonal still finds a wedge.
