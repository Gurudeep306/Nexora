## Intuition
Travelling from A towards B, a house is on your left exactly when the turn A → B → house is counter-clockwise. The orientation orient(A, B, P) = (B − A) × (P − A) gives that turn with one cross product.

## Approach
1. Let u = B − A.
2. For each house P, compute c = u.x·(P.y − A.y) − u.y·(P.x − A.x).
3. Count it as left if c > 0, right if c < 0, on the road if c = 0.

Sample: u = (6, 3). For (1, 5): 6·4 − 3·1 = 21, left. For (5, 0): 6·(−1) − 3·5 = −21, right. For (−2, 0): 6·(−1) − 3·(−2) = 0, on the road even though it lies behind A, because the road goes on forever.

## Why it works
(B − A) × (P − A) = |B − A||P − A| sin θ, where θ is the angle from the road's direction to P. It is positive when P is counter-clockwise from the direction of travel (the left side), negative on the right, zero on the line.

## Complexity
O(1) per house, O(n) in all.

## Pitfalls
- The order is (B − A) × (P − A). Swapping the two vectors swaps left and right.
- The road is a whole line, so no box check is needed: points behind A or beyond B on the line count as on the road.
- Use 64-bit integers: each product can reach 4·10¹².
