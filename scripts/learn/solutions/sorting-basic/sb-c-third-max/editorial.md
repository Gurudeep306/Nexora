## Intuition
Sort in decreasing order and skip repeats: the third value you meet is the third largest distinct value. If you never meet a third one, the answer is the largest.

## Approach
Sort descending, then walk keeping a count of distinct values seen; stop at the third. If there are fewer than three distinct values, print the first (largest) value.

For 2 2 3 1: descending 3 2 2 1, distinct values 3, 2, 1, so 1.

## Why it works
In decreasing order, distinct values appear from largest to smallest, each block once, so the third block start is the third largest distinct value.

## Complexity
O(n log n), or O(n) by tracking the top three distinct values in one pass.

## Pitfalls
- Repeats do not count: 2 2 3 1 has third maximum 1, not 2.
- With fewer than three distinct values, print the maximum.
