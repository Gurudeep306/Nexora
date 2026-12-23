## Intuition
Compare the last letters of the two prefixes. If they match, they can end the common subsequence together: 1 + LCS of both prefixes without them. If not, one of them is unused: take the better of dropping either.

## Approach
`L[i][j]` = LCS of a[0..i) and b[0..j). `L[i][j] = L[i−1][j−1] + 1` if `a[i−1] == b[j−1]`, else `max(L[i−1][j], L[i][j−1])`. Keep only the previous row.

Example: `abcde`, `ace` → 3.

## Why it works
In a best common subsequence, the last letters of the two prefixes are either matched to each other or at least one is unused; the recurrence covers both cases and takes the best.

## Complexity
O(|a|·|b|) time (2.25·10⁶ here), O(|b|) memory with two rows.

## Pitfalls
- Confusing subsequence with substring: letters need not be next to each other.
- With one rolling row, save the diagonal value before overwriting; two rows are simpler.
