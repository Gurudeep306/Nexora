## Intuition
Adding in binary bit by bit: 1 + 1 gives 0 with a carry. So a XOR b is the sum without carries, and (a AND b) &lt;&lt; 1 is the carries, each moved to the place it goes. Add those two the same way until there is nothing left to carry.

## Approach
while b ≠ 0: carry = (a & b) &lt;&lt; 1; a = a ^ b; b = carry. Then a is the sum.

## Why it works
a + b = (a ^ b) + 2·(a & b) at every step, so the sum never changes. Each round pushes the lowest carry at least one place left, so after at most 32 rounds (in a 32-bit word) the carry is 0.

## Complexity
At most 32 rounds per pair.

## Pitfalls
- Negative numbers work in a fixed-width word; in C and C++ use unsigned so the shift is defined, then convert back.
- Python integers never overflow, so a negative carry would run forever: keep a and b masked to 32 bits and convert to signed at the end.
