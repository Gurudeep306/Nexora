## Intuition
`fib(n)` makes one call (itself) plus all the calls of `fib(n − 1)` and of `fib(n − 2)`. So the number of calls obeys its own recurrence: calls(n) = 1 + calls(n − 1) + calls(n − 2), with calls(0) = calls(1) = 1. Counting the tree is much cheaper than walking it.

## Approach
Fill two small tables from 0 up to n: `f[i] = f[i−1] + f[i−2]` and `c[i] = 1 + c[i−1] + c[i−2]`. Print `f[n]` and `c[n]`.

## Why it works
The recursion tree of `fib(n)` is a root with the trees of `fib(n − 1)` and `fib(n − 2)` under it, so its node count follows the recurrence above. One can show calls(n) = 2·fib(n + 1) − 1, which grows like 1.618ⁿ: for n = 89 that is about 5.8 · 10¹⁸ calls.

## Complexity
Time $O(n)$, space $O(n)$ (or $O(1)$ with two variables each).

## Pitfalls
- calls(89) ≈ 5.8 · 10¹⁸ needs 64-bit integers (BigInt in JavaScript); calls(90) would no longer fit.
