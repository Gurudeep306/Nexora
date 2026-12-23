## Intuition
Reading a path digit by digit builds the number as you go: the number so far times 10, plus the new digit. Carry that number down the tree; at each leaf, add it to the total.

## Approach
`walk(x, num)`:
1. `num = (num · 10 + val[x]) mod M`, with M = 10⁹ + 7.
2. If x is a leaf, add `num` to the total (mod M).
3. Otherwise recurse into each child with `num`.

On `4 9 0 5 1`: the paths spell 495, 491 and 40; total 1026.

## Why it works
By induction, `num` at x is the number spelled by the root-to-x path (mod M). Taking the remainder after each step is allowed because `(a · 10 + d) mod M` depends only on `a mod M`.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Paths have up to 1000 digits: without the modulus even 64-bit integers overflow after 18 digits.
- Adding inner nodes' numbers: only leaves end a path.
