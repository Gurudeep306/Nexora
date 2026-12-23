## Intuition
Look at the two ends of the piece `s[i..j]`. If they are equal, a longest palindromic subsequence can keep both, wrapped around the best inside. If they differ, they cannot both be its outer letters, so drop one of them.

## Approach
`L[i][i] = 1`. For i from n − 1 down to 0, and j from i + 1 up:
- `s[i] = s[j]`: `L[i][j] = L[i + 1][j − 1] + 2` (with an empty inside counting 0);
- otherwise: `L[i][j] = max(L[i + 1][j], L[i][j − 1])`.

Row i reads only row i + 1, so keep two rows. "bbbab" gives 4.

## Why it works
If the ends match, take any optimal palindrome inside the piece; swapping its outer pair for s[i] and s[j] (or adding them if it doesn't use the ends) is never worse. If the ends differ, a palindrome's first and last letters are equal, so at least one end is unused. This is also LCS(s, reverse(s)).

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- Filling i upward reads `L[i + 1][…]` before it exists; go i downward (or by length).
- For j = i + 1 with equal letters the inside is empty: the answer is 2.
