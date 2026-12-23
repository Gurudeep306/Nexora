## Intuition
Each layer is the set of points on the current hull's boundary, corners and points along the sides. The previous problem already finds that set with a monotone chain that pops only on right turns. So repeat it: find the boundary, remove it, and go again, until nothing is left.

## Approach
1. Sort the distinct points once. Removing points keeps the rest sorted, so later rounds need no new sort.
2. Each round counts one layer. If at most two points are left, or all are on one line, that is the last layer.
3. Otherwise run the lower and upper chains, popping only when orient &lt; 0, mark every point they keep, and remove the marked points.

Sample 1: the square's corners go first; (2, 2), (4, 2) and (3, 4) form the second layer; (3, 3) alone is the third. Sample 2: three points on a line are one layer.

## Why it works
Each round removes exactly the points on the current hull's boundary (see "Posts on the fence"), and every round removes at least three points or ends the loop, so it stops. The answer is the number of rounds.

## Complexity
O(n) per round after the first sort, and at most n/3 rounds: O(n²) worst case, which is fine for n ≤ 2000. (Chazelle found an O(n log n) method, far harder to write.)

## Pitfalls
- Without the one-line check, a straight set of leftover points loops forever or splits into wrong layers.
- Remove repeated points first: they count once.
- Points along a side belong to the current layer, so pop only on right turns.
