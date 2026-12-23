## Intuition
After the deletions both strings must hold every letter the same number of times. For each letter, the larger count has to come down to the smaller one, and that costs their difference.

## Approach
`cnt[k]` = (count of letter k in a) − (count in b). The answer is the sum of `|cnt[k]|` over all 26 letters.

## Why it works
Letters are independent: deleting copies of one letter never helps another. For letter k the best is to keep `min(countA, countB)` copies on each side, deleting `|countA − countB|`; any fewer deletions leaves the counts unequal.

## Complexity
Time $O(n + m)$, space $O(26)$.

## Pitfalls
- Use the absolute value: a letter can be in surplus on either side.
