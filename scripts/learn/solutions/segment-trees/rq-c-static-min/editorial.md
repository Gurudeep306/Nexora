## Intuition
The array never changes, so pay once for a table and answer every query with two reads. Precompute the minimum of every block whose length is a power of two. Any range is covered by two such blocks of the same length, one starting at l and one ending at r; they may overlap, which does not matter for minimum.

## Approach
1. st[0][i] = a[i]. For k ≥ 1, st[k][i] = min(st[k − 1][i], st[k − 1][i + 2^(k − 1)]).
2. For a query l r: len = r − l + 1, k = ⌊log₂ len⌋.
3. Answer min(st[k][l], st[k][r − 2^k + 1]).

For `5 2 8 6 3 7 1 4` and the query 2 6 (0-based 1 … 5), len = 5 and k = 2: min(st[2][1], st[2][2]) = min(2, 3) = 2.

## Why it works
2^k ≤ len < 2^(k + 1), so the two blocks of length 2^k starting at l and ending at r together cover l … r and stay inside it. Every element of the range is in at least one block, and both blocks hold only range elements, so the smaller of the two minimums is the range minimum. Counting the overlap twice changes nothing because min(x, x) = x.

## Complexity
O(n log n) to build, O(1) per query.

## Pitfalls
- Precompute ⌊log₂⌋ for 1 … n (or use the leading-zero count) instead of calling a floating-point log.
- The table needs ⌊log₂ n⌋ + 1 rows; row k has n − 2^k + 1 entries.
