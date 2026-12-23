## Intuition
A left shift by k throws away the top k bits. A rotation keeps them: they are exactly x &gt;&gt; (32 − k), and they go into the k empty places at the bottom.

## Approach
Reduce k modulo 32 (rotating by 32 changes nothing). If k = 0 the answer is x; otherwise it is `(x << k) | (x >> (32 - k))`, kept to 32 bits.

## Complexity
$O(1)$ per query.

## Pitfalls
- Shifting a 32-bit value by 32 is undefined in C and C++, which is why k = 0 is handled apart.
- With a 64-bit type, mask the result with 2³² − 1.
