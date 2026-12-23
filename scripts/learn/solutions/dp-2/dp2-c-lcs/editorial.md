## Intuition
Compare the strings from the end. If the last letters of `a[1..i]` and `b[1..j]` are equal, a longest common subsequence can use both of them as its last letter. If they differ, at least one of them is not used, so drop it and solve the smaller pair. Every question is about two prefixes, so a table `L[i][j]` holds all the answers.

## Approach
`L[0][j] = L[i][0] = 0`. For every i and j:
- `a[i] = b[j]`: `L[i][j] = L[i − 1][j − 1] + 1`;
- otherwise: `L[i][j] = max(L[i − 1][j], L[i][j − 1])`.

Each row needs only the row above, so keep two rows of length m + 1. The answer is `L[n][m]`.

For abcbd and bdcb the corner is 3 (bcb).

## Why it works
If the last letters match, take any optimal common subsequence of the two prefixes; replacing its last letter by this pair keeps it common and as long, so the match is always used. If they differ, no common subsequence ends with both, so one of the two shorter problems contains an optimal answer. The table checks both.

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- A full 2001 × 2001 table of ints is fine in C++, but two rows are simpler and lighter in Python and JavaScript.
- On a mismatch, never add 1; on a match, the diagonal is enough.
