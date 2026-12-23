## Intuition
To turn a window into one repeated letter, keep its most common letter and replace the rest: that costs length − maxCount. The window is valid while that cost is at most k, and the rule is monotone, so grow and shrink.

## Approach
Count letters in the window (26 counters). For each r: add s[r]; while (r − l + 1) − max(counts) > k, remove s[l]; record r − l + 1. Taking the maximum of 26 counters is O(26) per step.

For "AABABBA" with k = 1: the window AABA needs one replacement and has length 4; every window of 5 needs at least two.

## Why it works
Shrinking a window cannot raise length − maxCount by more than it lowers the length, and removing letters keeps any smaller window at least as cheap, so a valid window's sub-windows are valid. For each r the loop finds the smallest valid l, giving the longest valid window ending at r.

## Complexity
O(26 · n) time, O(26) memory. (Keeping the largest count ever seen, without lowering it, makes it O(n); the answer stays correct because the window only grows when a larger count appears.)

## Pitfalls
- Shrink by recomputing the cost each step; a stale maximum must be handled deliberately, as in the note above.
- k may be 0: then the answer is the longest run of one letter.
