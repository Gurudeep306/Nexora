## Intuition
"max − min ≤ limit" is monotone: removing values can only lower the max and raise the min. So use a grow-and-shrink window, but the window needs its max and min after every change. Two monotonic deques give both in O(1).

## Approach
mx holds indices with decreasing values (front = max), mn indices with increasing values (front = min). For each r: push r into both (popping smaller values from mx's back and larger ones from mn's back). While a[mx.front] − a[mn.front] > limit: l += 1, and drop a front whose index is now below l. Record r − l + 1.

For 8 2 4 7 with limit 4: the windows 2 4 and 4 7 both fit; 2 4 7 has 7 − 2 = 5 > 4. Answer 2.

## Why it works
Each deque's front is the max (or min) of a[l..r], by the monotonic-deque invariant, as long as indices below l are removed from the front. The shrink loop moves l to the smallest start whose window fits, so r − l + 1 is the longest valid window ending at r.

## Complexity
O(n) time: every index enters and leaves each deque once. O(n) memory.

## Pitfalls
- When l moves, drop a deque's front only if its index is now outside; the other front may still be inside.
- A heap or sorted multiset also works, in O(n log n).
