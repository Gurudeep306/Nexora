## Intuition
Every palindrome has a centre: one letter (odd length) or the gap between two letters (even length). There are 2n − 1 centres. From each, expand outwards while the two ends match: that finds the longest palindrome around that centre.

## Approach
For centre c = 0..2n−2: `lo = c / 2`, `hi = lo + c % 2`. While `lo ≥ 0`, `hi < n` and `s[lo] == s[hi]`: lo−−, hi++. The palindrome is s[lo+1..hi−1]. Keep the longest; on a tie keep the smaller start.

Example: `babad` → centre at index 1 gives `bab`, centre at 2 gives `aba`; same length, `bab` starts first.

## Why it works
Every palindrome is the maximal expansion of its own centre or contained in it, so the longest one is found from its centre.

## Complexity
O(n²) time in the worst case (`aaaa…`), O(1) memory. Manacher's algorithm does it in O(n) but is rarely expected in an assessment.

## Pitfalls
- Forgetting even-length centres misses `bb` in `cbbd`.
- Tie rule: update on equal length only if the new start is smaller.
