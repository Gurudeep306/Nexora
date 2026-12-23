## Intuition
Build the string one character at a time. A 0 can always come next; a 1 only when the previous character is not a 1. Trying 0 before 1 at every step lists the strings in increasing order.

## Approach
`go(cur)`: if `cur` has length n, print it. Otherwise call `go(cur + "0")`, and if `cur` is empty or ends in 0, call `go(cur + "1")`.

## Why it works
Every valid string is reached by exactly one path, and invalid strings are cut off as soon as they would contain 11. Among strings of equal length, a 0 before a 1 at the first difference means smaller, so the order is increasing.

## Complexity
The count is fib(n + 2) (2584 for n = 16), each of length n: $O(n \cdot \text{fib}(n+2))$. The cut-off means no dead branches are explored deeper than one step.

## Pitfalls
- Checking the whole string for "11" only at the end explores all 2ⁿ strings; check while building.
