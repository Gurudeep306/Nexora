## Intuition
Let C(k) be the number of calls made by `fib(k)`, counting itself. A call for k < 2 makes no further calls, so C(0) = C(1) = 1. A call for k ≥ 2 is itself one call plus everything `fib(k − 1)` and `fib(k − 2)` make: C(k) = 1 + C(k − 1) + C(k − 2). That is a recurrence just like Fibonacci's, so it fills the same way.

## Approach
Keep `a = C(i)`, `b = C(i + 1)`, starting at 1, 1. Repeat n times: `a, b = b, (1 + a + b) mod M`. Print `a`.

For n = 5: 1, 1, 3, 5, 9, 15. Fifteen calls.

## Why it works
The calls form a tree: the root `fib(k)` and two subtrees for k − 1 and k − 2. Counting nodes of a tree is 1 + the sizes of its subtrees, which is exactly the recurrence. The loop keeps the last two values, as in the Fibonacci problem.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Don't forget the `1 +` for the call itself.
- C(k) = 2F(k + 1) − 1, so it grows as fast as Fibonacci: take the remainder each step.
