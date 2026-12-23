## Intuition
Every value is positive, so the window's sum only grows when it widens and only falls when it narrows. That is what makes a sliding window safe here: once the window reaches S, try to shrink it from the left while it still does.

## Approach
Grow `r` one step at a time, adding a[r]. While the total is at least S, record `r − left + 1` and remove a[left]. Print the best length, or 0 if the total never reached S.

Example: `2 3 1 2 4 3`, S = 7: windows `2 3 1 2` (4), `4 3` (2) → 2.

## Why it works
For each right end r, the loop finds the largest left end whose window still reaches S, because all values are positive: dropping a[left] can only lower the sum. Left never needs to move back, since a later r only makes windows bigger. So every right end gets its best window.

## Complexity
Each index enters and leaves once: O(n) time, O(1) memory.

## Pitfalls
- The sum reaches 2·10¹⁴ and S reaches 10¹⁵: 64-bit.
- "At least S", not "exactly S".
- Printing n + 1 (or infinity) when nothing reaches S: print 0.
