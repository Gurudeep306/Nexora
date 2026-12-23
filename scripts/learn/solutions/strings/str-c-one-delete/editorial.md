## Intuition
Walk two pointers inward while the ends match. At the first mismatch, one of those two characters must be the one you delete, so there are only two strings left to check.

## Approach
Move `i`, `j` inward while `s[i] == s[j]`. If they meet, YES. Otherwise answer YES if `s[i+1..j]` or `s[i..j−1]` is a palindrome, NO otherwise.

## Why it works
Pairs before the first mismatch already match, and deleting a character inside them would not fix the mismatch without breaking them (any valid deletion can be moved to i or j). So deleting `s[i]` or `s[j]` covers every possibility.

## Complexity
Time $O(n)$: one walk, then at most two more checks. Space $O(1)$.

## Pitfalls
- Trying to delete every position and re-checking is $O(n^2)$.
- Check both options: `cbbcc` needs the right one, `ccbbc`-style strings the left one.
