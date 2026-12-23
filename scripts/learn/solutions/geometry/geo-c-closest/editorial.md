## Intuition
Checking all pairs is about 1.25·10⁹ distances for 5·10⁴ planes. Divide and conquer: split the planes by x into two halves and solve each. The closest pair is then either inside a half, or it crosses the split line, and a crossing pair closer than the halves' best d must have both planes within d of the line. Few planes can be that close to each other and to the line, so the merge step is fast.

## Approach
1. Sort by x. Recursively, a call on a range returns the best squared distance and leaves its range sorted by y.
2. Ranges of at most 3 planes: try every pair, then sort them by y.
3. Otherwise split at the middle plane's x (midx), solve both halves, and merge them by y.
4. Walk the merged list. Skip planes with (x − midx)² ≥ best. For each kept plane, look back through the kept ones while the y gap squared is below best, and improve best.

Sample: the halves give |EF|² = 5 on the right and |AC|² = 8 on the left; no strip pair beats 5.

## Why it works
A pair closer than d crossing the line has both planes less than d from it, so the strip keeps it. Going up in y, the planes within d above a strip plane sit in a 2d × d box; cut into eight d/2 squares, each holds at most one plane (two in one square would be closer than d on the same side). So each plane compares with at most 7 others, and the merge is linear.

## Complexity
T(n) = 2T(n/2) + O(n) = O(n log n).

## Pitfalls
- Merge by y as the recursion returns; sorting each strip from scratch gives O(n log² n).
- Compare squared values only: no square roots, no rounding. Squared distances reach 8·10¹⁴, so use 64-bit integers.
- Two planes at one spot give 0; make sure the base case and the strip handle repeats.
