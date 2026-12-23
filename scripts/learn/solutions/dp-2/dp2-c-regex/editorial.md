## Intuition
Same table as wildcards, but now a star belongs to the character before it. Treat `x*` as one unit. Either it matches nothing (skip both pattern characters), or it matches the text's last letter (if x is that letter or a dot) and possibly more before it, so we stay on the same unit and drop the letter.

## Approach
`M[i][j]`: do the first i pattern characters match the first j text letters? `M[0][0] = T`.
- `p[i] = *` with x = `p[i − 1]`: `M[i][j] = M[i − 2][j] or (j > 0 and (x = . or x = t[j]) and M[i][j − 1])`;
- otherwise: `M[i][j] = j > 0 and (p[i] = . or p[i] = t[j]) and M[i − 1][j − 1]`.

The first column is T only through pairs `x*` that match nothing.

## Why it works
In any match, the unit `x*` covers some run of text letters. If the run is empty, the rest of the pattern matched everything (`M[i − 2][j]`). If not, its last letter is t[j], which must equal x (or x is a dot), and the shorter run is again covered by the same unit (`M[i][j − 1]`). Single characters cover exactly one letter.

## Complexity
$O(|p| \cdot |t|)$ time; the full table is $10^6$ booleans.

## Pitfalls
- `a*` may match **zero** a's: "c*a*b" matches "aab".
- Python's or JavaScript's own regex engines can take exponential time on patterns like `a*a*a*…c`; write the table.
