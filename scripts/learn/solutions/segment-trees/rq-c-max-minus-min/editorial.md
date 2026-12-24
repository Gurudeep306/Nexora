## Intuition
max − min needs both the largest and the smallest value of the range. Both are idempotent (counting a value twice changes nothing), so build two sparse tables, one for each, and answer every query with four reads.

## Approach
1. Build mx[k][i] and mn[k][i]: the maximum and minimum of a[i … i + 2^k − 1], each from two entries of the row above.
2. For l r: k = ⌊log₂(r − l + 1)⌋, s = r − 2^k + 1.
3. Print max(mx[k][l], mx[k][s]) − min(mn[k][l], mn[k][s]).

For `4 9 1 7 3 8` and the query 1 3: max 9, min 1, so 8.

## Why it works
The two blocks starting at l and ending at r cover the range and stay inside it, and an element counted in both blocks changes neither the maximum nor the minimum. So both halves of the answer are exact.

## Complexity
O(n log n) to build, O(1) per query, 2 · n log n numbers of memory.

## Pitfalls
- Don't compute max and min with one loop per query: q · n is too slow.
- One shared k and s serve both tables.
