## Intuition
Prefix sums answer fast but update slowly; a plain array updates fast but answers slowly. A Fenwick tree does both in O(log n): entry i holds the sum of the lowbit(i) values ending at i, so a prefix is a few entries and a value sits in a few entries.

## Approach
1. Start with an all-zero tree and call add(i, a[i]) for every i.
2. `1 i x`: add(i, x). It walks i, i + lowbit(i), … while ≤ n.
3. `2 l r`: print prefix(r) − prefix(l − 1). prefix walks i, i − lowbit(i), … down to 0.

In the sample, after `1 3 6` the array is 3 1 10 1 5 and `2 2 4` prints 12.

## Why it works
The blocks visited by prefix(i) are disjoint and together cover exactly 1 … i (one block per set bit of i). The entries changed by add(i) are exactly those whose block contains i. So every entry always holds the true sum of its block.

## Complexity
O(n log n) to build this way (O(n) is possible), O(log n) per operation, O(n) memory.

## Pitfalls
- Indices must start at 1: lowbit(0) = 0 and the loop never ends.
- Every value and update is at most 10⁹, so any sum is at most (n + q) · 10⁹ = 4·10¹⁴: too big for 32 bits, fine for 64 (and exact in a JavaScript number).
