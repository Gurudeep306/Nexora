## Intuition
To get the next larger arrangement, change as little as possible at the end. Find the longest tail that is already in decreasing order: it is the largest arrangement of its values, so it cannot grow by itself. The value just before it must grow, by the smallest possible step.

## Approach
1. Find the largest i with `a[i] < a[i+1]`. If none, the whole array is decreasing: reverse it and stop.
2. Find the largest j with `a[j] > a[i]` (in the tail) and swap a[i] and a[j].
3. Reverse the tail a[i+1..], which turns it from decreasing to increasing.

Example: `1 3 2` → i = 0, j = 2 (2 > 1) → `2 3 1` → reverse tail → `2 1 3`.

## Why it works
Positions before i stay the same; a[i] grows by the least possible amount (the smallest larger value in the tail); and the tail becomes its smallest arrangement. Any smaller change would not be larger, or would be larger than this.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Use `≥` and `≤` in the scans so repeated values work: in `1 5 1` the next arrangement is `5 1 1`.
- Sorting the tail is O(n log n); it is already decreasing, so reversing is enough.
