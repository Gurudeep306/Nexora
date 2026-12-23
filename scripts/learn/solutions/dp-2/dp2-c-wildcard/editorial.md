## Intuition
Ask: does the first i pattern characters match the first j text letters? Look at the last pattern character. A letter or `?` must use the last text letter, so both step back. A `*` either stands for nothing (drop the star) or its run ends with the last text letter (keep the star, drop the letter).

## Approach
`M[0][0] = T`; `M[0][j] = F` for j > 0; `M[i][0]` is T while the pattern so far is all stars.
- `p[i] = *`: `M[i][j] = M[i − 1][j] or M[i][j − 1]`;
- `p[i] = ?` or `p[i] = t[j]`: `M[i][j] = M[i − 1][j − 1]`;
- otherwise F.

Rows by pattern position, two rows of booleans. Print YES if `M[|p|][|t|]`.

## Why it works
A star's run is either empty, or ends with the text's last letter, in which case the rest of the run (possibly empty) is again matched by the same star: that is the "left" cell. Every match of the pattern falls into exactly one of these cases, and so does every non-star character.

## Complexity
$O(|p| \cdot |t|)$ time, $O(|t|)$ memory.

## Pitfalls
- Plain backtracking on patterns like `*a*a*a…` against "aaaa…c" takes exponential time; the table does not.
- The first column: `M[i][0]` is T only while every pattern character so far is a star.
