## Intuition
`1 << i` is a mask with only bit i set. Each of the four operations is one operator with that mask.

## Approach
- set: `x |= 1 << i` (OR forces the bit to 1)
- clear: `x &= ~(1 << i)` (AND with a mask that is 1 everywhere except bit i)
- toggle: `x ^= 1 << i` (XOR with 1 flips)
- test: `(x >> i) & 1`

## Complexity
$O(1)$ per operation.

## Pitfalls
- i goes up to 59: build the mask from a 64-bit 1 (`1LL << i`, `1L << i`, BigInt in JavaScript). `1 << 40` in 32 bits is wrong.
