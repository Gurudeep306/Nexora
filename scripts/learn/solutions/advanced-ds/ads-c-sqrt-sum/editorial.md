## Intuition
A plain array makes a total O(n); prefix sums make a correction O(n). Cutting the street into blocks of about √n shops, each remembering its own total, makes both about √n: a correction touches one block, and a total reads a few loose shops and a few block totals.

## Approach
1. B = ⌈√n⌉. Block j holds shops jB … jB + B − 1 (0-based), and `block[j]` is their total.
2. `1 i x`: add `x − a[i]` to `block[i / B]`, then set `a[i] = x`.
3. `2 l r`: walk three parts:
   - single shops from l until l is the start of a block,
   - whole blocks while the block ends at or before r,
   - single shops up to r.

Sample: 12 shops, B = 4, block totals 9, 22, 21. The total of shops 2…11 (0-based 1…10) reads shops 1, 2, 3, then block 1 (22), then shops 8, 9, 10: 41.

## Why it works
Every position from l to r is added exactly once: either alone or inside the one block that wholly fits. A block total is only used when the whole block lies inside [l, r], and each correction keeps its block's total equal to the sum of its shops.

## Complexity
A correction is O(1). A total reads at most B − 1 shops on each side and at most n / B blocks: O(√n). Overall O(n + q·√n).

## Pitfalls
- Totals reach 2·10⁴ × 10⁹: use 64-bit integers.
- The input is 1-based; the blocks are easiest 0-based.
- When l and r sit in the same block, the first loop must also stop at r (`l <= r` in its condition).
