## Intuition
Read the bits of x from the right, one at a time, and build the answer from the left: each bit you take off x is pushed onto the answer.

## Approach
Repeat 32 times: `ans = (ans << 1) | (x & 1)`, then `x >>= 1`. After 32 steps the bit that was at position 0 is at position 31.

## Complexity
$O(32)$ per number.

## Pitfalls
- Use an unsigned 32-bit type (or 64-bit and mask), or the top bit turns the answer negative. In JavaScript finish with `>>> 0`.
- Always do all 32 steps, even when x becomes 0 early: the trailing zeros become leading bits.
