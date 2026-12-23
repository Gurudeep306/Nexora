## Intuition
n! = n · (n − 1)!, and the smaller factorial is the same problem on a smaller input. Trust the call `fact(n − 1)` to return the right value; your job is only the last multiplication.

## Approach
`fact(n)` returns 1 when n ≤ 1 (the base case), otherwise `n * fact(n - 1)`. Each call waits on the call stack until the one below it returns.

## Why it works
By induction: `fact(0)` and `fact(1)` are right, and if `fact(n − 1)` is right then `n * fact(n − 1)` is n!.

## Complexity
Time $O(n)$; the stack holds $n$ frames at its deepest.

## Pitfalls
- 20! ≈ 2.4 · 10¹⁸ fits in a signed 64-bit integer, 21! does not. Use `long long` / `long`; in JavaScript use BigInt, since doubles lose precision past 2⁵³.
- Forgetting the base case recurses forever and overflows the stack.
