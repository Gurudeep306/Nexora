## Intuition
The recursive evaluator reads a token: a number is its own value; an operator evaluates the next two expressions and combines them. Read the tokens from the **right** instead, and every operator finds both of its operands already computed, waiting on a stack: the explicit stack replaces the call stack.

## Approach
Scan the tokens from last to first. Push each number (mod 10⁹ + 7). For an operator, pop a (its first operand, on top) and b, push a op b mod 10⁹ + 7, keeping the result in [0, 10⁹ + 7). At the end the stack holds one value.

## Why it works
Scanning right to left, an operator’s operands are the two complete expressions just to its right, and they were reduced to single values before the scan reached the operator. The first operand is nearer, so it is on top.

## Complexity
Time and memory $O(n)$ for n tokens, with no recursion: a chain like `+ 1 + 1 + 1 …` is 10⁵ levels deep and would overflow most default stacks.

## Pitfalls
- Order matters for `-`: the first operand is the one popped first.
- After subtracting, add 10⁹ + 7 before taking mod so the result is never negative.
- Multiply in 64 bits (BigInt in JavaScript).
