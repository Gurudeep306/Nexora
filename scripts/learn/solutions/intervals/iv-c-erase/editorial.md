## Intuition
Cancelling the fewest meetings is the same as keeping the most meetings that do not overlap. Keep the meeting that ends first: it leaves the most time for everything else.

## Approach
Sort by end. Keep last = the end of the last kept meeting (start at minus infinity). For each meeting [s, e): if s ≥ last, keep it and set last = e; otherwise it overlaps the last kept one, so cancel it. Print the number cancelled.

For [1, 2), [2, 3), [3, 4), [1, 3): sorted by end [1, 2), [2, 3), [1, 3), [3, 4). Keep [1, 2) and [2, 3); [1, 3) starts at 1 < 3, cancel; keep [3, 4). One cancelled.

## Why it works
Exchange argument: take any best set of kept meetings and its meeting f that ends first. The greedy first pick g ends no later than f, so replacing f by g keeps the set valid and the same size. Repeating this on the meetings that start after g ends shows that the greedy keeps as many as any best set.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- Half-open: s ≥ last keeps a meeting that starts exactly when the last one ends.
- Sorting by start fails: [1, 100) would be kept and block everything.
- Sorting by length fails too: a short meeting can clash with two others.
