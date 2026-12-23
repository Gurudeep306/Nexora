## Intuition
Each binary digit is worth twice the one to its right. Reading left to right, every new digit doubles what you have so far and adds itself, just as decimal reading multiplies by 10.

## Approach
Start with v = 0. For each digit d: v = 2·v + d (or `v << 1 | d`).

## Complexity
Time $O(L)$ for L digits, $O(1)$ memory.

## Pitfalls
- 62 digits need a 64-bit integer; in JavaScript use BigInt (`BigInt('0b' + s)`).
