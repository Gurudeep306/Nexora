## Intuition
A palindrome is its own mirror: the first character equals the last, the second equals the second-to-last, and so on. Check those pairs from both ends.

## Approach
`i = 0`, `j = n − 1`. While `i < j`: if `s[i] != s[j]`, the answer is NO; otherwise move both pointers inward. If they meet, the answer is YES.

## Why it works
A string is a palindrome exactly when `s[k] == s[n−1−k]` for every k. The two pointers visit each such pair once; the middle character of an odd-length string has no partner and needs no check.

## Complexity
Time $O(n)$ (at most n/2 comparisons, and it stops at the first mismatch), space $O(1)$.

## Pitfalls
- Comparing with a reversed copy also works but uses $O(n)$ extra memory.
