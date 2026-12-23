## Intuition
NOT flips all 64 bits, including the leading zeros, which turns a small number into a huge negative one. We want to flip only the bits from the highest 1 down.

## Approach
Let k be the bit length of n. The mask 2^k − 1 has exactly those k bits set. XOR with it flips them: answer = n XOR (2^k − 1). For n = 0, by the statement, the answer is 1.

## Complexity
$O(\log n)$ to find k (or $O(1)$ with a built-in).

## Pitfalls
- `~n` on its own flips the leading zeros too.
- Build the mask with a 64-bit 1: `1ULL << k`, `1L << k`.
