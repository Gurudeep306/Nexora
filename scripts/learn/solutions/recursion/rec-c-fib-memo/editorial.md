## Intuition
The plain recursion recomputes the same values again and again: fib(n − 2) is computed by fib(n) and again inside fib(n − 1). There are only n + 1 different questions, fib(0) … fib(n). Answer each once and remember it.

## Approach
Keep `memo[i]`, empty at first. `fib(i)`: if i < 2 return i; if `memo[i]` is set return it; otherwise compute `fib(i − 1) + fib(i − 2)`, store it, return it.

## Why it works
The memo only stores values that were computed correctly, so reading it is the same as recomputing. Each fib(i) is computed once; every other request is a lookup.

## Complexity
Time $O(n)$ instead of about $1.618^n$ calls; space $O(n)$ for the memo and the stack.

## Pitfalls
- fib(90) ≈ 2.9·10¹⁸ needs 64-bit integers (BigInt in JavaScript).
- Use a marker that cannot be an answer for “not computed”, such as −1 (fib(0) is 0).
