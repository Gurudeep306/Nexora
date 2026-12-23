## Intuition
Generate strings left to right, but never put a 1 right after a 1. A bad prefix is never built, so nothing has to be filtered at the end.

## Approach
`go(len)`: at a full length, save the string. Otherwise try 0, then try 1 only if `len == 0` or `path[len − 1] == '0'`. Count the saved strings and print the count first.

## Why it works
Every valid string has only valid prefixes, so the search reaches it; and the rule refuses exactly the choices that would create "11", so every saved string is valid. Trying 0 before 1 keeps dictionary order, as in "Every binary string".

## Complexity
The number of valid strings is the Fibonacci number $F(n + 2)$ (about $1.618^n$). Every node of the search is a valid prefix, so the time is $O(F(n+2) \cdot n)$, and the space $O(n)$ besides the output.

## Pitfalls
- The count comes before the strings, so collect them first.
