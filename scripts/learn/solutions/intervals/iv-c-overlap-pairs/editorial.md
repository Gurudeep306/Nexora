## Intuition
Counting overlapping pairs directly means looking at up to 2·10¹⁰ pairs. Count the opposite instead: two closed intervals do not overlap exactly when one ends before the other starts. That is easy to count with sorted ends.

## Approach
Sort all ends into E. For each interval [s, e], the intervals that end strictly before s are apart from it and lie entirely to its left; their number is a lower bound of s in E. Add these up to get apart, which counts every non-overlapping pair exactly once (from its right member). Print n(n − 1)/2 − apart.

For [1, 3], [2, 5], [4, 6], [7, 8]: E = 3, 5, 6, 8. Ends before 1: 0; before 2: 0; before 4: 1; before 7: 3. apart = 4, so 6 − 4 = 2 pairs overlap: ([1, 3], [2, 5]) and ([2, 5], [4, 6]).

## Why it works
For a non-overlapping pair, exactly one member ends before the other starts (both cannot, since each starts no later than it ends). So the pair is counted once, when we look at the member on the right. An interval never counts itself, because its own end is not less than its own start.

## Complexity
O(n log n): one sort and one binary search per interval.

## Pitfalls
- n(n − 1)/2 is about 2·10¹⁰: use 64-bit integers.
- Closed intervals touching at a point overlap, so count ends strictly less than s.
