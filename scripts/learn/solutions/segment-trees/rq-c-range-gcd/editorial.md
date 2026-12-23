## Intuition
The array never changes, so pay once for a table and answer every query with two reads. Precompute the gcd of every block whose length is a power of two. Any range is covered by two such blocks of the same length, one starting at l and one ending at r; they may overlap, which does not matter for gcd.

## Approach
1. st[0][i] = a[i]. For k ≥ 1, st[k][i] = gcd(st[k − 1][i], st[k − 1][i + 2^(k − 1)]).
2. For a query l r: len = r − l + 1, k = ⌊log₂ len⌋.
3. Answer gcd(st[k][l], st[k][r − 2^k + 1]).

For `12 18 24 9 27 36` and the query 3 6 (0-based 2 … 5), len = 4 and k = 2: the single block st[2][2] = gcd(24, 9, 27, 36) = 3, read twice.

## Why it works
2^k ≤ len < 2^(k + 1), so the two blocks of length 2^k starting at l and ending at r together cover l … r and stay inside it. gcd(x, x) = x, so a value counted in both blocks does not change the result, exactly as with minimum.

## Complexity
O(n log n) to build, O(1) per query plus one gcd of two numbers (O(log 10⁹)).

## Pitfalls
- Precompute ⌊log₂⌋ for 1 … n (or use the leading-zero count) instead of calling a floating-point log.
- The table needs ⌊log₂ n⌋ + 1 rows; row k has n − 2^k + 1 entries.
