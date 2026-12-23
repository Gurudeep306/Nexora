## Intuition
In an 8-bit two’s complement byte, bits 0 to 6 are worth 1, 2, …, 64 as usual, but bit 7 is worth −128. So `11111111` is −128 + 127 = −1.

## Approach
Read the 8 bits as an unsigned value v (0 to 255). If the top bit is set (v ≥ 128), the signed value is v − 256; otherwise it is v.

## Why it works
Subtracting 256 swaps the top bit’s +128 for −128: v − 256 = (v − 128) − 128.

## Complexity
$O(8)$ per byte.
