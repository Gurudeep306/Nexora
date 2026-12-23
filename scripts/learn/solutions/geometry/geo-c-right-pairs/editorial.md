## Intuition
Checking every pair with a dot product is O(n²), too slow for 10⁵ vectors. But being at a right angle depends only on direction, not length. If each vector is reduced to its direction, the partner of direction (x, y) is exactly the direction (−y, x), turned 90° counter-clockwise. So count directions and multiply.

## Approach
1. Reduce each vector (x, y) by g = gcd(|x|, |y|): (x/g, y/g). Vectors with the same direction now look the same; opposite directions stay different.
2. Count how many vectors have each reduced direction.
3. For each direction d = (x, y) with count c, add c × count(−y, x).

Sample: (1, 2), (−2, 1), (4, −2) and (2, 4) reduce to (1, 2), (−2, 1), (2, −1) and (1, 2). (1, 2) turned is (−2, 1): 2 × 1 = 2 pairs. (2, −1) turned is (1, 2): 1 × 2 = 2 more. (3, 0) → (1, 0) turned is (0, 1), and (0, −5) → (0, −1) turned is (1, 0): one more. Total 5.

## Why it works
a·b = 0 exactly when b is a positive multiple of a turned by +90° or by −90°. In the first case the pair is counted from a's direction, in the second from b's (since then a is b turned by +90°). Never both, so every pair is counted once.

## Complexity
O(n log C) for the gcds and O(n) or O(n log n) for the counting.

## Pitfalls
- Do not reduce to a sign-free form: (1, 2) and (−1, −2) are different directions, and both are perpendicular to (−2, 1).
- The answer can reach about 2.5·10⁹: use 64-bit integers.
- Counting both +90° and −90° partners for every direction counts each pair twice.
