## Intuition
A recursive call splits a function into “before the call” and “after the call”. Code before the call runs on the way down, as the stack grows: n, n − 1, …, 1. Code after the call runs on the way back up, as each frame resumes: 1, 2, …, n.

## Approach
`go(n)`: if n = 0 return. Print n, call `go(n − 1)`, print n again. One call prints all 2n numbers.

## Why it works
`go(n)` prints n, then everything `go(n − 1)` prints (by induction: n − 1 … 1 1 … n − 1), then n. That is exactly n … 1 1 … n.

## Complexity
Time $O(n)$, stack depth $n$ (at most 1000).

## Pitfalls
- Collect the output in a buffer and print once; separating with spaces is easiest when you gather the numbers in a list.
