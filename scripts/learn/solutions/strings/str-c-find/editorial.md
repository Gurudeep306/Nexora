## Intuition
Slide the pattern along the text. At each start position, compare character by character and stop at the first mismatch; the first position where everything matches is the answer.

## Approach
For `i = 0 … n − m`: `j = 0`; while `j < m` and `t[i + j] == p[j]`, `j++`. If `j == m`, print `i`. If no start works, print −1.

## Why it works
Every possible start is tried in order, so the first full match found is the first occurrence.

## Complexity
Worst case $O((n − m + 1) \cdot m)$ (text `aaaa…ab`, pattern `aa…ab`); usually much faster because mismatches come early. KMP and the Z-function reach $O(n + m)$.

## Pitfalls
- Stop at `n − m`, not `n − 1`, or you read past the end of the text.
- If `m > n` the answer is −1 at once.
