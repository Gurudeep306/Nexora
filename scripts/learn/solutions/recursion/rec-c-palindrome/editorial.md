## Intuition
A word is a palindrome when its two ends match and the part between them is a palindrome. A word of length 0 or 1 always is.

## Approach
`pal(i, j)`: if i ≥ j return true; if s[i] ≠ s[j] return false; otherwise return `pal(i + 1, j − 1)`. Print YES or NO for `pal(0, n − 1)`.

## Why it works
The definition of a palindrome (reads the same backwards) is exactly “ends equal and middle a palindrome”, so the recursion is a direct restatement of it.

## Complexity
Time $O(n)$, stack depth at most $n/2$. It stops at the first mismatch.

## Pitfalls
- Compare by index; slicing a new string at each call makes it $O(n^2)$.
