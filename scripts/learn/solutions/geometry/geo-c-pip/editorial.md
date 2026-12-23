## Intuition
Shoot a ray from the bench to the right. Every time it crosses the boundary it passes from inside to outside or back, and far away it is surely outside. So an odd number of crossings means the bench is inside. The only care needed is with the boundary itself and with a ray that passes exactly through a corner.

## Approach
For each bench Q, go round the edges A → B:
1. If orient(A, B, Q) = 0 and Q is in the box of A and B, Q is on the edge: print `BOUNDARY`.
2. The edge can cross the ray only if exactly one end is strictly above Q: (A.y > Q.y) ≠ (B.y > Q.y).
3. It crosses to the right of Q when Q is on the left of the edge as it goes upwards: (orient(A, B, Q) > 0) = (B.y > A.y). Then flip `inside`.
4. After all edges print `INSIDE` or `OUTSIDE`.

Sample: Q = (3, 3) in the pentagon is crossed once (by the edge (6, 1) → (5, 5)): inside. Q = (0, 4) is crossed twice, by (6, 1) → (5, 5) and by (5, 5) → (2, 4): outside. The edge (2, 4) → (0, 2) is not counted, since its end at height 4 is not strictly above Q.

## Why it works
The half-open rule "strictly above" counts a corner at Q's height as below. When the ray passes through a corner, its two edges are counted once together if the boundary crosses the ray there and zero or two times if it only touches it, which is what parity needs. Using whole-number orientations keeps every test exact.

## Complexity
O(n) per bench, O(n·q) in all.

## Pitfalls
- Counting edges with both ends included counts a corner on the ray twice and flips the answer.
- Check the boundary before counting, so benches on an edge are never mistaken for inside or outside.
- A horizontal edge never satisfies step 2, which is right: the ray runs along it, not across it.
