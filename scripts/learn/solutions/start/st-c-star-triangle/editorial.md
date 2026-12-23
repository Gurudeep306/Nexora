## Intuition
Row $i$ has $i$ stars. An outer loop picks the row; the row itself is $i$ stars.

## Approach
For $i = 1..n$, print `*` repeated $i$ times and a line break.

## Why it works
The outer loop visits rows 1 to n in order, and each row prints exactly its formula.

## Complexity
$O(n^2)$ characters, at most 5,050 for n = 100.

## Pitfalls
- Starting at $i = 0$ prints an empty first line.
- Don't add a space between stars.
