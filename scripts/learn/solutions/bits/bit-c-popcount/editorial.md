## Intuition
`n & (n - 1)` removes exactly the lowest 1 bit of n. So the number of times you can do it before n reaches 0 is the number of 1 bits. This is Kernighan’s loop, and it runs once per 1 bit, not once per bit.

## Approach
count = 0; while n ≠ 0: n &= n − 1, count++. Built-ins do the same in one instruction: `__builtin_popcountll`, `Long.bitCount`, `bin(n).count('1')` (or `int.bit_count()` in Python 3.10+).

## Complexity
$O(\text{number of 1 bits})$ per query.
