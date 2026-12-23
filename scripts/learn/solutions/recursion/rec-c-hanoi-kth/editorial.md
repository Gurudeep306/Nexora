## Intuition
The 2ⁿ − 1 moves come in three blocks: 2ⁿ⁻¹ − 1 moves of the smaller tower (A → B), one move of the largest disk (A → C), then 2ⁿ⁻¹ − 1 moves of the smaller tower (B → C). Knowing k tells you which block you are in, so only one recursive call is needed.

## Approach
Let half = 2ⁿ⁻¹. If k = half, the answer is the largest disk’s move, `from to`. If k < half, recurse into the first block: n − 1 disks, from → via, with the roles of via and to swapped. If k > half, recurse into the last block with k − half: n − 1 disks, via → to, with from and via swapped.

## Why it works
This mirrors the recursive solution exactly, but follows one branch of it. The block sizes come from M(n) = 2ⁿ − 1.

## Complexity
O(n) per query (at most 60 steps), even though the full list has 2⁶⁰ moves.

## Pitfalls
- 2⁵⁹ needs 64-bit integers; in Java and C use `1L << (n - 1)` / `1LL << (n - 1)`, in JavaScript BigInt.
- The single-branch recursion is a tail call, so it is written here as a loop.
