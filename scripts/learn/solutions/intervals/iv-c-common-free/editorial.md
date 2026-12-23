## Intuition
Nobody is free exactly where somebody is busy. Who is busy does not matter, so pour every busy time into one list, merge it, and read off the gaps.

## Approach
Collect all busy times [s, e). Sort by start. Walk with t = the end of the busy time covered so far (start t = 0). For each [s, e): if s > t, then [t, s) is free; then t = max(t, e). At the end, if t < D, then [t, D) is free.

For D = 12 and busy times [1, 3), [6, 7), [2, 4), [9, 12): sorted [1, 3), [2, 4), [6, 7), [9, 12). Free: [0, 1), then t = 4, [4, 6), then t = 7, [7, 9), then t = 12 = D.

## Why it works
t is always the end of the union of all busy times seen so far, starting from 0. Because the list is sorted by start, a start s > t means nothing seen covers [t, s), and nothing later can either, since later busy times start at s or after. So exactly the reported stretches are free.

## Complexity
O(m log m) for m busy times in total, O(m) for the walk.

## Pitfalls
- [1, 3) and [3, 5) leave no free moment: report a gap only when s > t.
- Remember the free stretch before the first busy time and after the last one.
- Print 0 when the day has no free time.
