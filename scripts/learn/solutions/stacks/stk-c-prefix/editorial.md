## Intuition
Prefix is postfix read backwards. Walk the tokens from the right and every operator finds its two operands already on the stack.

## Approach
Read tokens right to left. Push numbers. On an operator, pop `a` (the top) and then `b`, and push `a op b`. Note the order flips compared with postfix: now the top is the **left** operand.

## Why it works
Reading `op X Y` from the right, `Y` is finished first and pushed, then `X` on top of it. So when `op` arrives, the top is `X` (left) and below it is `Y` (right).

## Complexity
$O(m)$ time and memory.

## Pitfalls
- Using the postfix operand order: `- 10 3` must give 7.
- Rounding toward zero in Python.
