## Intuition
Walk inwards as for a normal palindrome. As long as the ends match, no deletion is needed. At the first mismatch, one of those two letters must be the one deleted, so only two candidates remain.

## Approach
1. lo = 0, hi = n − 1; move inwards while s[lo] = s[hi].
2. At the first mismatch, answer YES if s[lo + 1..hi] or s[lo..hi − 1] is a palindrome, otherwise NO.
3. If no mismatch happens, the word is already a palindrome: YES.

For "abca": a = a, then b ≠ c. Skipping b leaves the middle "c", a palindrome, so YES (delete b to get "aca").

## Why it works
The outer pairs before the mismatch already match, and any valid deletion must remove s[lo] or s[hi]: otherwise that mismatched pair would still face each other. Checking both options covers every possibility.

## Complexity
O(n) time: the outer walk plus at most two inner checks, each O(n). O(1) memory.

## Pitfalls
- Trying every deletion is O(n²): too slow for 2·10⁵.
- Check **both** options; "eeccccbebaeeabebccceea" needs the right one.
