## Intuition
Sorting by angle needs a comparison "does a come before b?". Computing angles with `atan2` brings rounding; the sign of the cross product a × b says exactly whether b is counter-clockwise from a. But that sign only orders directions less than 180° apart, so first split the plane into two halves.

## Approach
1. A target is in the upper half when y > 0, or y = 0 and x > 0: angles in [0°, 180°). The rest (angles in [180°, 360°)) form the lower half.
2. Compare a and b: if they are in different halves, the upper one comes first.
3. In the same half, a comes first when a × b = a.x·b.y − a.y·b.x > 0.
4. If a × b = 0 they point the same way (within one half they cannot be opposite): the nearer one, by squared length, comes first.
5. Sort with this comparison.

Sample: B (3, 1), E (1, 2) and C (−1, 3) are upper; F (−3, 0) is lower because its angle is exactly 180°. E × C = 1·3 − 2·(−1) = 5 > 0, so E is before C.

## Why it works
Within one half, any two directions are less than 180° apart, so "b is counter-clockwise from a" is a true order (it matches comparing the angles). Two different halves are ordered by their angle ranges. The comparison is therefore consistent, which a sort needs.

## Complexity
O(n log n) comparisons, each O(1) with whole numbers.

## Pitfalls
- Without the halves, the cross product rule loops round the circle, and the sort may give any order or even crash.
- The negative x-axis (y = 0, x < 0) is at 180°: it belongs to the lower half.
- Cross products reach 2·10¹⁴: use 64-bit integers.
