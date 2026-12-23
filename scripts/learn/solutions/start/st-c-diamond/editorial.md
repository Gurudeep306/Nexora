## Intuition
A diamond is the pyramid followed by the pyramid's rows again, from row $n - 1$ back down to row 1. One formula for a row serves both halves.

## Approach
Define `row(i)` = $n - i$ spaces + $2i - 1$ stars. Print `row(1)..row(n)`, then `row(n-1)..row(1)`.

## Why it works
The bottom half mirrors the top without repeating the widest row, giving $n + (n - 1) = 2n - 1$ lines.

## Complexity
$O(n^2)$ characters.

## Pitfalls
- Printing row n twice makes a flat middle.
- n = 1: just one star.
