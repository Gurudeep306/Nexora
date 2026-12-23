## Intuition
Compare the text from both ends at once. Characters that do not count (spaces, punctuation) are simply stepped over by the pointer standing on them.

## Approach
lo = 0, hi = n − 1. While lo < hi:
- if s[lo] is not a letter or digit, lo += 1;
- else if s[hi] is not, hi −= 1;
- else compare lower(s[lo]) and lower(s[hi]); a mismatch means NO, a match moves both inwards.
If the loop ends, print YES.

For "race a car": cleaned it is "raceacar"; the fourth pair compares e with c: NO.

## Why it works
After skipping, s[lo] and s[hi] are the i-th character from the front and from the back of the cleaned text, for the same i. A palindrome needs every such pair to match, and the loop checks each pair exactly once.

## Complexity
O(n) time, O(1) extra memory (no cleaned copy is built).

## Pitfalls
- A line made only of punctuation is a palindrome (the cleaned text is empty).
- Digits count: "0P" is NO.
- In C/C++, pass `unsigned char` to `isalnum` and `tolower`.
