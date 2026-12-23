## Intuition
Choose the first piece: it must be a palindrome `s[0..j]`. Then cut the rest the same way. A table `pal[i][j]` answers "is s[i..j] a palindrome?" in O(1), so the search never re-checks a piece.

## Approach
1. Fill `pal[i][j] = s[i] == s[j] and (j − i < 2 or pal[i + 1][j − 1])` for i from the end.
2. `go(i)`: if `i == n`, return 1. Otherwise return the sum of `go(j + 1)` over all j ≥ i with `pal[i][j]`.

## Why it works
Every cutting is determined by its first piece and the cutting of what follows, so summing over every valid first piece counts each cutting exactly once. Only palindromic pieces are ever chosen.

## Complexity
Plain backtracking visits one leaf per answer: up to $2^{19} = 524288$ for "aaa…a" (20 letters), which is fast. Since `go(i)` depends only on i, memoizing it turns this into an $O(n^2)$ dynamic program, the bridge to the DP chapters.

## Pitfalls
- A string of one letter repeated has $2^{n-1}$ cuttings; use 64-bit counts if n grows.
