## Intuition
A common supersequence must contain every letter of a and every letter of b. A letter can serve both strings only if it is part of a subsequence common to both, and then it must appear in the same order in both. So the most letters we can share is the LCS, and every other letter must be written separately.

## Approach
Compute `L = LCS(a, b)` with the two-row table. Print `|a| + |b| − L`.

abac and cab: LCS = 2 ("ab"), so 4 + 3 − 2 = 5, for example "cabac".

## Why it works
**At least:** in any common supersequence, mark which positions serve a and which serve b; the positions serving both spell a common subsequence, so at most L letters are shared and the length is at least |a| + |b| − L. **Reachable:** walk an LCS; before each shared letter, write the letters of a and of b that come before it, then the shared letter once. That uses exactly |a| + |b| − L letters.

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- The answer is a length, not the LCS itself.
- A direct DP is also possible (`1 + min(…)` on a mismatch, `1 + diagonal` on a match), but the formula is shorter and harder to get wrong.
