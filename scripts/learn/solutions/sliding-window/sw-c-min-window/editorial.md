## Intuition
Grow the window until it covers t (every needed letter, with repeats), then shrink it from the left as long as it still covers t, recording each window. When a needed letter leaves, grow again. Both ends only move right.

## Approach
need[c] = count of c in t; missing = |t|. For each r: if need[s[r]] > 0, missing −= 1; need[s[r]] −= 1. While missing = 0: record [l, r] if strictly shorter than the best; need[s[l]] += 1; if need[s[l]] > 0, missing += 1; l += 1. Print the best window, or NONE.

For s = "ADOBECODEBANC", t = "ABC": windows ADOBEC (6), CODEBA (6) and finally BANC (4) are recorded; BANC is the answer.

## Why it works
need[c] is (copies of c still needed) − (extra copies held), so missing counts the letters of t not yet covered. For each r, the shrink loop records every covering window ending at r down to the shortest one, so the shortest covering window overall is seen. Recording only strictly shorter windows keeps the first, which is the leftmost among equal lengths (windows are met in increasing order of r, and equal-length ones with a smaller start end earlier).

## Complexity
O(|s| + |t|) time, O(alphabet) memory.

## Pitfalls
- Count copies: t = "AAB" needs two As.
- Upper and lower case are different letters: index counts by the character code, not by letter − 'a'.
