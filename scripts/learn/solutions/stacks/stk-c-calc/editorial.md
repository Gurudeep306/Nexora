## Intuition
Run shunting-yard, but instead of writing operators to an output string, **apply** them at once to a second stack of numbers. Two stacks: numbers and operators.

## Approach
- A run of digits: push the number.
- `(`: push to the operator stack.
- `)`: reduce until `(`, then drop it.
- Operator `c`: while the top operator is not `(` and has precedence ≥ `c`'s, reduce. Then push `c`.
- Reduce = pop two numbers `b`, `a` and one operator, push `a op b`.
- At the end, reduce until no operator is left.

## Why it works
This is exactly the infix-to-postfix conversion, with each operator evaluated at the moment it would have been written to the postfix output. Since postfix evaluation is correct, so is this. All four operators group left to right, so equal precedence pops.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Parsing multi-digit numbers one digit at a time.
- Popping on strictly greater only: `8-3-2` becomes `8-(3-2)` = 7 instead of 3.
- Skipping spaces.
- Rounding toward zero for negative intermediate results (`2*(5-8)/4` = −1).
