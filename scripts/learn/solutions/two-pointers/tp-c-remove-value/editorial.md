## Intuition
Filter in place with a reader and a writer: the reader visits every value, the writer only advances when a value is kept.

## Approach
w = 0. For each r, if a[r] ≠ v then a[w] = a[r] and w += 1. Print w, then a[0..w − 1] if w > 0.

For 0 1 2 2 3 0 4 2 with v = 2: kept 0 1 3 0 4, so w = 5.

## Why it works
Invariant: a[0..w − 1] holds the values different from v among a[0..r − 1], in order. Since w ≤ r, writing a[w] never overwrites an unread value.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- When every value equals v, print just 0 (no second line).
- Do not shift the rest of the array left on each removal: that is O(n²).
