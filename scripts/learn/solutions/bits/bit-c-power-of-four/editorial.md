## Intuition
4^k = 2^(2k): a power of four is a power of two whose only 1 bit is at an even position (0, 2, 4, …).

## Approach
n &gt; 0, n & (n − 1) = 0 (one 1 bit), and n & 0x5555555555555555 ≠ 0. The mask has ones exactly at the even positions (0x5 = 0101).

## Complexity
$O(1)$.

## Pitfalls
- 2, 8 and 32 pass the power-of-two test but fail the mask.
