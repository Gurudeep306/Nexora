## Intuition
Every palindrome has a centre: one character (odd length) or the gap between two (even length). Grow outward from each of the 2n − 1 centres while the ends match; the longest growth is the answer.

## Approach
For each `c`: expand `(lo, hi) = (c, c)` and `(c, c+1)` while `lo ≥ 0`, `hi < n` and `s[lo] == s[hi]`. The palindrome found is `s[lo+1 .. hi−1]`, of length `hi − lo − 1`. Keep the longest; on a tie keep the earlier start.

## Why it works
Any palindrome `s[l..r]` has a centre, and expanding from that centre reaches at least `l..r`, because every pair inside it matches. So the best centre finds the longest palindrome.

## Complexity
Time $O(n^2)$ in the worst case (`aaaa…`), space $O(1)$. Manacher's algorithm does it in $O(n)$; see the String algorithms chapter.

## Pitfalls
- Forgetting the even centres misses `bb` in `cbbd`.
- Checking every substring separately is $O(n^3)$.
