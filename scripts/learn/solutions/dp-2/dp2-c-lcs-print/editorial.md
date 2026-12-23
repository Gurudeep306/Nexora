## Intuition
To choose letters from the front, we need to know how long a common subsequence can still get from any point. Fill the table backwards: `S[i][j]` = LCS length of the suffixes `a[i..]` and `b[j..]`. Now build the answer one letter at a time: the next letter should be as small as possible, as long as the rest can still reach the full length.

## Approach
1. `S[i][j] = S[i + 1][j + 1] + 1` if `a[i] = b[j]`, else `max(S[i + 1][j], S[i][j + 1])`, with zeros past the ends.
2. `nextA[i][c]` = first position ≥ i of letter c in a (same for b), filled from the back.
3. Start at `i = j = 0` with `need = S[0][0]`. Try letters c = a … z: let `p = nextA[i][c]`, `q = nextB[j][c]`. If both exist and `S[p + 1][q + 1] = need − 1`, write c, move to `p + 1, q + 1` and decrease `need`.

For abcbd and bdcb (length 3): b works (after it, 2 more fit), then c, then b: "bcb".

## Why it works
A letter c can come next in some longest common subsequence exactly when, after its earliest occurrences, the suffixes still have LCS `need − 1`. Taking the earliest occurrences is never worse: later ones leave shorter suffixes. Trying letters in alphabet order picks the smallest possible next letter, and a smaller first letter always makes a smaller word of the same length.

## Complexity
$O(n \cdot m + 26(n + m))$ time and $O(n \cdot m)$ memory.

## Pitfalls
- Walking back from the corner of the usual table gives *a* longest subsequence, not the dictionary-smallest one.
- Use the suffix table, not the prefix table, when choosing from the front.
