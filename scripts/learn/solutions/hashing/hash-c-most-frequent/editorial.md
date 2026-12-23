## Intuition
Count every value once in a map from value to count; then the answer is the key with the biggest count.

## Approach
1. One pass: `cnt[x] += 1`.
2. One pass over the map: keep the best (count, value), preferring a larger count, and for equal counts a smaller value.

For 4 1 4 2 1 1 4 the counts are 4→3, 1→3, 2→1; 1 and 4 tie, so print 1.

## Why it works
After the first pass every count is exact, and the second pass compares every distinct value under the stated order.

## Complexity
O(n) expected time and O(d) memory for d distinct values.

## Pitfalls
- Ties: the smallest value wins, not the one seen first.
- Do not sort counts without keeping the value attached to each.
