## Intuition
Any cutting has a last piece, and it must be a palindrome. If it is `s[i..j]`, the rest is the prefix `s[0..i − 1]`, which should be cut as well as possible. So `cuts[j]` (for the prefix ending at j) tries every palindrome ending at j.

## Approach
Fill two things together, j from left to right, i from 0 to j:
- `P[i][j] = (s[i] = s[j]) and (j − i < 2 or P[i + 1][j − 1])`: is `s[i..j]` a palindrome?
- if so, `cuts[j] = min(cuts[j], i = 0 ? 0 : cuts[i − 1] + 1)`.

Start with `cuts[j] = j` (every letter alone). Print `cuts[n − 1]`.

"aabcb": cuts = 0, 0, 1, 2, 1 (aa | bcb).

## Why it works
Every cutting's last piece is some palindrome `s[i..j]`, and its earlier pieces are a cutting of the prefix before i, costing at least `cuts[i − 1]`. Trying every i takes the best. `P[i + 1][j − 1]` belongs to column j − 1, which is already filled when column j starts.

## Complexity
$O(n^2)$ time and $O(n^2)$ bits of memory for P.

## Pitfalls
- A cut count is pieces − 1: a whole-string palindrome needs 0 cuts.
- Checking each piece letter by letter costs O(n³): build P alongside.
