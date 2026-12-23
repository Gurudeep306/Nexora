## Intuition
AND, OR and XOR work on each bit position on its own. AND keeps a 1 only where both have one, OR where either has one, XOR where exactly one has one.

## Approach
Apply the three operators directly: `a & b`, `a | b`, `a ^ b`.

## Complexity
$O(1)$ per pair.

## Pitfalls
- Values up to 10¹⁸ need 64-bit integers. JavaScript’s `&` works on 32 bits only, so use BigInt there.
- In C and C++, `&` binds weaker than `==`: write `(a & b) == 0`, with the brackets.
