## Intuition
The same idea as for two strings, with one more index. Look at the last letters of the three prefixes. If all three are equal, use them together. Otherwise at least one of them is not the last letter of a common subsequence, so drop one of the three and keep the best.

## Approach
`L[i][j][k]` for prefixes of lengths i, j, k; zero when any length is 0.
- `a[i] = b[j] = c[k]`: `L[i][j][k] = L[i − 1][j − 1][k − 1] + 1`;
- otherwise: the max of `L[i − 1][j][k]`, `L[i][j − 1][k]`, `L[i][j][k − 1]`.

Keep two layers over i (each a (|b| + 1) × (|c| + 1) grid).

## Why it works
A common subsequence ends with one letter taken from each string. If the three last letters are not all equal, they cannot all be that final letter, so some string's last letter is unused and dropping it loses nothing. When they are all equal, the exchange argument from two strings applies to all three.

## Complexity
$O(|a| \cdot |b| \cdot |c|)$ = $10^6$ steps at most; $O(|b| \cdot |c|)$ memory.

## Pitfalls
- LCS(LCS(a, b), c) is **wrong**. For ab, ba and b, the pair's LCS may come out as "a", which shares nothing with c, yet "b" is common to all three.
- Mixed matches (a[i] = b[j] ≠ c[k]) are mismatches.
