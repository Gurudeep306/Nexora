## Intuition
Look at the last letters. If they match, they cost nothing and the problem shrinks by one letter on both sides. If not, the last edit was one of three: replace A's last letter with B's, delete A's last letter, or insert B's last letter. Each leaves a smaller version of the same question.

## Approach
`d[i][j]` = edits to turn the first i letters of A into the first j letters of B. `d[i][0] = i`, `d[0][j] = j`. If `A[i−1] == B[j−1]`, `d[i][j] = d[i−1][j−1]`; else `1 + min(d[i−1][j−1], d[i−1][j], d[i][j−1])` (replace, delete, insert). Keep only two rows.

Example: horse → ros takes 3 (replace h with r, delete r, delete e).

## Why it works
Any shortest edit list either keeps the last letters matched (free when equal) or ends by fixing the end of A with one of the three edits; the rest of the list is a shortest list for the smaller prefixes. The table tries all three and keeps the cheapest, so by induction each cell is the true minimum.

## Complexity
O(|A|·|B|) time (4·10⁶ here), O(|B|) memory with two rows.

## Pitfalls
- Off-by-one between the table index i and the letter A[i−1].
- With two rows, the "insert" case reads the **current** row's j−1 cell, the other two read the previous row.
