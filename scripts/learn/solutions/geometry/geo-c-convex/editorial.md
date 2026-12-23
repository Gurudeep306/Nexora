## Intuition
Walk round the boundary. On a convex polygon you always turn the same way: all left if the corners go counter-clockwise, all right if clockwise. A dent is a corner that turns the other way. Straight corners (cross product 0) turn neither way, so they are ignored.

## Approach
1. For every corner i, with neighbours i − 1 and i + 1 (wrapping round), compute c = (P[i] − P[i−1]) × (P[i+1] − P[i]).
2. Remember whether any c was positive and whether any was negative.
3. The polygon is convex unless both happened.

Sample 1: the corner (3, 2) turns the opposite way from the others: `NO`. Sample 2: the corner (2, 0) is straight (c = 0), the other four turn left: `YES`.

## Why it works
For a simple polygon, the boundary turns by a total of exactly ±360°. If every non-straight turn has the same sign, each is less than 180°, every interior angle is at most 180°, and the polygon is convex. A turn of the other sign is an interior angle above 180°: a dent.

## Complexity
O(n) time.

## Pitfalls
- Wrap round: the first and last corners need their neighbours from the other end.
- Do not treat 0 as a dent: a straight corner keeps the shape convex.
- The test assumes a simple polygon. A star that crosses itself can turn the same way at every corner without being convex.
