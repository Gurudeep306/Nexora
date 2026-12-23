## Intuition
The smallest convex fence round the cows is their convex hull, so this is two lessons joined: build the hull with the monotone chain, then take its area with the shoelace formula. Every step stays in whole numbers.

## Approach
1. Build the hull: sort by (x, y), remove repeats, and run the lower and upper chains, popping while the turn is not left.
2. If the hull has fewer than 3 corners (all cows on one line or one spot), the area is 0.
3. Otherwise s = Σ (x_i·y_(i+1) − x_(i+1)·y_i) round the hull. The hull is counter-clockwise, so s ≥ 0.
4. Print s / 2, with `.5` when s is odd.

Sample 1: the hull is (0, 1), (2, 0), (5, 1), (6, 4), (4, 5), (1, 4). Its terms are −2, 2, 14, 14, 11 and 1, which add up to 40, so the area is 20.

## Why it works
The hull is the smallest convex set containing every cow: any convex fence round them must contain it. The monotone chain returns its corners in counter-clockwise order, which is exactly what the shoelace needs, and twice the area of a polygon with whole-number corners is a whole number.

## Complexity
O(n log n) for the hull and O(h) for the area.

## Pitfalls
- Handle the flat cases: with fewer than 3 hull corners the shoelace still gives 0, but some hull codes return odd lists then.
- Twice the area can reach about 8·10¹²: use 64-bit integers.
- Print an exact half instead of dividing in floating point.
