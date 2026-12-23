## Intuition
In postfix an operator always works on the two values computed just before it. Those are the two most recent results, so keep results on a stack.

## Approach
Read tokens left to right. A number is pushed. An operator pops `b` (the top) and then `a`, and pushes `a op b`. The last value on the stack is the answer.

## Why it works
By induction on the tokens: after each token the stack holds the values of the complete sub-expressions read so far, in order. An operator in postfix applies to the last two complete sub-expressions, which are the top two cells.

## Complexity
$O(m)$ time, $O(m)$ memory.

## Pitfalls
- Operand order: the top is the **right** operand. `8 2 -` is 6, not −6.
- Rounding toward zero: Python's `//` floors (−7 // 2 = −4); use `int(a / b)` only for small values, or fix the sign by hand.
- A token like `-11` is a number, not the minus operator: check the length.
