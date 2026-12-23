## Intuition
Write 0, 1, 2, … in binary and look down one column. Bit b follows a fixed pattern: 2^b zeros, then 2^b ones, repeating with period 2^(b+1). So each column can be counted with a division instead of a loop.

## Approach
For each bit b while 2^b ≤ n, with cycle = 2^(b+1) and m = n + 1 numbers (0 to n):
- full cycles give (m / cycle) · 2^b ones;
- the leftover m mod cycle numbers give max(0, (m mod cycle) − 2^b) more.
Add over all bits.

## Complexity
$O(\log n)$ per query.

## Pitfalls
- Count n + 1 numbers (0 to n), not n: 0 has no ones, so it changes nothing, but the cycle arithmetic needs it.
- Totals pass 2⁵³: use BigInt in JavaScript.
