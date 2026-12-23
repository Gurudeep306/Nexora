## Intuition
A window [left, right] is fine while it holds at most k different letters. Grow it to the right; when it holds too many, shrink it from the left until it is fine again. Track the widest fine window.

## Approach
`cnt[26]`, `distinct`. For each right: add `s[right]` (if its count becomes 1, distinct++). While `distinct > k`: remove `s[left]` (if its count becomes 0, distinct−−), left++. Then `best = max(best, right − left + 1)`.

Example: `eceba`, k = 2 → widest window `ece` → 3.

## Why it works
For each right end, the loop leaves left at the smallest index whose window is fine (left never needs to move back, since a wider window only has more letters). So each right end is tried with its longest fine window.

## Complexity
O(n) time: left and right each move at most n times. O(26) memory.

## Pitfalls
- Counting distinct letters by scanning the 26 counts every step is fine (26·n) but keeping `distinct` is cleaner.
- Using `if` instead of `while` when shrinking leaves windows with too many letters.
