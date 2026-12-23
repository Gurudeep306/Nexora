## Intuition
The usual hull code pops a point when the turn is not left, which throws away points in the middle of an edge. Here those points touch the fence and must be kept. So pop only on a strict right turn: then a chain keeps every point along its straight stretches. Count every post at a spot that ends up on either chain.

## Approach
1. Sort, and group posts by spot with a count per spot.
2. If there are at most 2 spots, or every spot is on the line through the first and last, all n posts touch the fence.
3. Lower chain: left to right, pop while orient(second-to-top, top, q) &lt; 0, then push q. Upper chain: the same, right to left.
4. Mark every spot on either chain and add up their post counts.

Sample 1: the square's 4 corners and the side points (2, 0) and (4, 2) touch; (2, 2) is inside. That is 6.

## Why it works
With pops only on right turns, a chain keeps a point exactly when it is on or below (for the lower chain) every segment of the final hull, which for a point inside the hull means it lies on a hull edge. The all-on-one-line case is set apart because there the two chains walk the same line and a missing check could double count or drop the middle; there every post is on the fence anyway.

## Complexity
O(n log n).

## Pitfalls
- The all-collinear case: handle it before the chains.
- Posts at the same spot each count: keep a count per spot instead of throwing repeats away.
- Popping on ≤ 0 (the usual hull) would drop (2, 0) and (4, 2) in the sample.
