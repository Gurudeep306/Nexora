## Intuition
Fix i: the sums a<sub>i</sub> + b<sub>0</sub>, a<sub>i</sub> + b<sub>1</sub>, … are sorted, because b is sorted. So the n·m sums are n sorted lists, one per row, and the k smallest sums are the first k values of their k-way merge. A heap of one front per row produces them without building the grid.

## Approach
1. Push (a<sub>i</sub> + b<sub>0</sub>, i, 0) for every i.
2. k times: pop (s, i, j), output s, and push (a<sub>i</sub> + b<sub>j+1</sub>, i, j + 1) if j + 1 < m.

For a = `1 7 11`, b = `2 4 6`, k = 4: the fronts are 3, 9, 13; popping 3 brings 5, popping 5 brings 7, then 7, then 9.

## Why it works
This is the k-way merge of the n rows; its invariant (one front per unfinished row) makes each pop the smallest unreported sum.

## Complexity
O(n + k log n) time, O(n) memory. Pushing only min(n, k) rows makes it O(min(n, k) + k log min(n, k)), since a row whose first sum is not among the k smallest is never needed.

## Pitfalls
- Sums reach 2·10⁹: beyond 32-bit int.
- Building all n·m pairs is up to 10¹⁰ entries.
- Starting with only (0, 0) and pushing both neighbours also works, but needs a visited set to avoid duplicates.
