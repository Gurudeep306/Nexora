## Intuition
The sign of a[i] in the answer depends on l, which changes per query. Fix the signs by position instead: b[i] = a[i] for odd i and −a[i] for even i. A range sum of b gives the alternating sum up to one overall sign, and that sign depends only on whether l is odd or even.

## Approach
1. Keep a Fenwick tree (or segment tree) of b[i] = (−1)^(i + 1) · a[i].
2. `1 i x`: the change in b[i] is sign(i) · (x − a[i]); add it and remember a[i] = x.
3. `2 l r`: s = sum of b[l … r]. Print s if l is odd, −s if l is even.

For `1 2 3 4 5`, b = 1 −2 3 −4 5. The query 2 4 gives −2 + 3 − 4 = −3, and l = 2 is even, so the answer is 3 = 2 − 3 + 4.

## Why it works
b[l] … b[r] carry the signs +, −, +, … starting from position 1. The query wants them starting from l. If l is odd those agree; if l is even every sign is flipped, which multiplies the sum by −1.

## Complexity
O(n log n) build, O(log n) per operation.

## Pitfalls
- A "set" query needs the old value to compute the change for a Fenwick tree: keep a copy of a.
- Answers reach 2·10¹⁴: use 64 bits.
