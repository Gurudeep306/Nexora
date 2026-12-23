## Intuition
Adding x to a long range cell by cell is O(n). With blocks of √n cells, a range again splits into loose cells at the ends and whole blocks in the middle. Loose cells are changed directly; a whole block just remembers "x was added to all of me", which is one number.

## Approach
1. B = ⌈√n⌉. Each block keeps `bsum` (the sum of its stored cells) and `lazy` (an amount added to every cell of the block but not written into the cells).
2. The real value of cell i is `a[i] + lazy[i / B]`, and the real sum of block b is `bsum[b] + lazy[b]·B`.
3. `1 l r x`: loose cells get `a[i] += x` and `bsum += x`; whole blocks get `lazy += x`.
4. `2 l r`: loose cells add their real value; whole blocks add their real sum.

Sample: after adding 10 to positions 2…6 of 1…7, the sum of 1…3 is 1 + 12 + 13 = 26.

## Why it works
Invariant: for every block, its real cells are `a[i] + lazy[b]`, and `bsum[b]` is the sum of the stored `a[i]` of that block. Updates keep both true: a loose change edits one stored cell and its block's `bsum`; a whole-block change edits only `lazy`, which every reader adds back.

## Complexity
Each operation touches at most 2(B − 1) loose cells and n / B blocks: O(√n). Overall O(n + q·√n).

## Pitfalls
- A full block of size B is only ever handled whole when it lies inside [l, r]; the last block may be shorter, but it is then always handled as loose cells, so `lazy[b]·B` is never used for it with a wrong size.
- Sums reach about 4·10¹⁴: use 64-bit integers. Values and x can be negative.
