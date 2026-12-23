## Intuition
Every comparison sort is a binary decision tree: each comparison is a node with two answers, and each leaf names one final order. n distinct values have n! possible orders, so the tree needs at least n! leaves. A binary tree of height h has at most 2^h leaves, so h must satisfy 2^h ≥ n!.

## Approach
For each query compute n! exactly (20! ≈ 2.4 · 10¹⁸ fits in a signed 64-bit integer), then find the smallest h with 2^h ≥ n! by doubling.

For n = 3: 3! = 6, and 2² = 4 < 6 ≤ 8 = 2³, so h = 3. For n = 4: 24 needs h = 5. For n = 5: 120 needs h = 7.

## Why it works
The worst-case number of comparisons is the height of the decision tree, and the leaf count argument shows the height is at least ⌈log₂ n!⌉. This is the information-theoretic lower bound; for small n it is often (not always) achievable.

## Complexity
O(n + log n!) per query, trivial for n ≤ 20.

## Pitfalls
- Do not use floating-point log₂: for exact powers of two, rounding can be off by one. Compare integers.
- n = 1 needs 0 comparisons, since 1! = 1 = 2⁰.
