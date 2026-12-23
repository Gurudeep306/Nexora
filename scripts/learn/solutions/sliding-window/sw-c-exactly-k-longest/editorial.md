## Intuition
"Exactly k distinct" is not monotone, but "at most k" is. For each r, the at-most-k window a[l..r] is the longest window ending at r with at most k letters; if it has exactly k, it is also the longest with exactly k, and if it has fewer, no window ending at r has exactly k.

## Approach
Run the usual window: add s[r], shrink while more than k distinct letters, and record r − l + 1 only when the window holds exactly k distinct letters. Print −1 if that never happens.

For "eceba" with k = 2: "ece" has exactly 2 distinct letters and length 3; no longer window does.

## Why it works
Any window ending at r with exactly k distinct letters has at most k, so it starts at or after l and is no longer than a[l..r]. If a[l..r] has fewer than k distinct letters, every window inside it does too, so none ending at r has exactly k.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- s may have fewer than k different letters in total: print −1.
- Recording every window with at most k (not exactly k) answers a different question.
