## Intuition
Distance from the origin is √(x² + y²), and the square root keeps order, so comparing x² + y² gives the same ranking with exact integer arithmetic. Ties fall back to x, then y.

## Approach
Sort the points by the key (x² + y², x, y).

For (3,4), (1,1), (−3,−4), (0,5): squared distances 25, 2, 25, 25. (1,1) first; the three at 25 by x: (−3,−4), (0,5), (3,4).

## Why it works
For non-negative numbers, a < b exactly when √a < √b, so ordering by x² + y² is ordering by distance; the extra keys make the order total.

## Complexity
O(n log n) time.

## Pitfalls
- x² + y² reaches 2·10¹⁸: it fits in a signed 64-bit integer but not in a double exactly, and not in a JavaScript number; use BigInt there.
- Floating-point square roots can call two different distances equal.
