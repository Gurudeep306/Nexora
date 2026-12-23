## Intuition
If intervals are sorted by start, anything that could cover an interval comes before it. Among those, only the one reaching farthest right matters: the interval is covered exactly when its end is at most that farthest end.

## Approach
Sort by start, and on equal starts by end from largest to smallest. Walk with far = the largest end seen so far. If an interval's end is ≤ far, it is covered; otherwise keep it and set far to its end. Print the number kept.

For [1, 4], [3, 6], [2, 8]: sorted [1, 4], [2, 8], [3, 6]. far becomes 4, then 8; [3, 6] has 6 ≤ 8, so it is covered. Two remain.

## Why it works
Every earlier interval starts at or before the current one (the tie order puts longer ones first). If an earlier one has end ≥ the current end, it covers the current one. If none does, no later interval can cover it either, because a later one starts later (or at the same start but is not longer). Identical copies: the first copy is kept, the others have end ≤ far and are dropped, leaving one.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- Without the tie rule, [1, 2] before [1, 4] keeps both, but [1, 2] is covered.
- Compare with ≤, so an exact copy counts as covered and only one copy stays.
