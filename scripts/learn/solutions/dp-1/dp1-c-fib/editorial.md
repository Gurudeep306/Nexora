## Intuition
The recursive definition asks for the same values again and again: fib(5) needs fib(3) twice, fib(2) three times. Each value depends only on the two before it, so compute them once, from small to large, and keep only the last two.

## Approach
Keep `a = F(i)` and `b = F(i + 1)`, starting at `a = 0, b = 1`. Repeat n times: `a, b = b, (a + b) mod M`. Then `a` is F(n).

## Why it works
After k rounds, `a = F(k)` and `b = F(k + 1)`: true at k = 0, and one round turns (F(k), F(k + 1)) into (F(k + 1), F(k) + F(k + 1)) = (F(k + 1), F(k + 2)). Taking the remainder after every addition keeps the numbers small and does not change the final remainder.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Plain recursion makes about $1.6^n$ calls: hopeless already for n = 50.
- Reduce modulo $10^9 + 7$ at every step; F(n) itself has about 0.2n digits.
