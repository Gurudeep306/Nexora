## Intuition
Same two pointers as a plain palindrome check, but each pointer first skips anything that is not a letter or digit, and letters are compared in lowercase.

## Approach
`i = 0`, `j = n − 1`. Loop while `i < j`: move `i` right past non-alphanumeric characters, move `j` left past them; if `lower(s[i]) != lower(s[j])` answer NO; else step both inward.

## Why it works
The skipping makes `i` and `j` walk the filtered string from both ends without building it, so each comparison is one mirrored pair of the filtered string.

## Complexity
Time $O(n)$, space $O(1)$.

## Pitfalls
- Keep `i < j` inside the skipping loops, or a line like `".,"` runs past the ends.
- Digits count: `"0P"` is not a palindrome.
