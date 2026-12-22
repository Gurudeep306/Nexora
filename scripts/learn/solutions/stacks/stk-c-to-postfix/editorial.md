## Intuition
Operands go straight to the output in the same order. Operators wait on a stack until we know nothing stronger is coming that should run first. This is Dijkstra's **shunting-yard** algorithm.

## Approach
- Letter: append to the output.
- `(`: push.
- `)`: pop to the output until `(`, then drop the `(`.
- Operator `c`: while the top is an operator that must run before `c`, pop it to the output. "Must run before" means higher precedence, or equal precedence when `c` groups left to right. Then push `c`.
- At the end, pop everything.

## Why it works
An operator on the stack is popped exactly when its right operand is complete: either a weaker (or equal, left-grouping) operator arrives, a `)` closes its group, or the input ends. That is when postfix writes an operator. For `^`, equal precedence does **not** pop, so `a^b^c` keeps both `^` and writes `abc^^`, which is `a^(b^c)`.

## Complexity
$O(n)$: each operator is pushed and popped once.

## Pitfalls
- Popping on equal precedence for `^` (gives `ab^c^`, the wrong grouping).
- Popping past a `(` while handling an operator.
- Forgetting to empty the stack at the end.
