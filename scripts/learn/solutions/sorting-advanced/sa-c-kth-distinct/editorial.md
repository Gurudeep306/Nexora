## Intuition
Repeats must count once, so first reduce the values to their distinct set. Sorting puts repeats side by side, where they are easy to skip; then the k-th distinct value is just the k-th value in that cleaned list.

## Approach
Sort the array. Walk it, counting a value only when it differs from its left neighbour. When the count reaches k, print that value. If the walk ends first, print `NONE`.

For 4 1 4 2 9 1 and k = 3: sorted 1 1 2 4 4 9, distinct 1 2 4 9, the third is 4.

## Why it works
After sorting, the first copy of each distinct value is exactly the position where the value changes, and those first copies appear in increasing order.

## Complexity
O(n log n) time for the sort, O(1) extra for the walk.

## Pitfalls
- k may be larger than the number of distinct values: print `NONE`.
- Do not count repeated values; compare with the previous value, not with a counter.
