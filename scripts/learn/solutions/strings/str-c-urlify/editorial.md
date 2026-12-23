## Intuition
The output is longer than the input (each space grows from 1 character to 3), so you cannot edit in place from the left without overwriting. Build a new string.

## Approach
Walk the line; append `%20` for a space and the character itself otherwise, into a builder (or a list joined at the end).

Classic in-place variant: if the array already has room at the end, count the spaces, then fill from the right end so nothing unread is overwritten.

## Why it works
Each input character produces exactly its replacement, in order.

## Complexity
Time $O(n)$, space $O(n)$ for the output.

## Pitfalls
- `+=` on an immutable string in a loop copies it each time ($O(n^2)$ in Java or older JavaScript engines); use a builder.
- Read the whole line: spaces are the point of the problem.
