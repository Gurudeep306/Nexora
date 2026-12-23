## Intuition
A window of k letters has no repeat exactly when it holds k different letters. So keep letter counts for the window and a number of distinct letters, both updated in O(1) per slide.

## Approach
Count the first k letters (26 counters) and how many are non-zero. For each slide, add s[r] and remove s[r − k], adjusting distinct when a count goes 0 → 1 or 1 → 0. Count the windows where distinct = k.

For "xyzzaz" with k = 3: xyz (3 distinct, good), yzz, zza, zaz: 1 good window.

## Why it works
distinct always equals the number of letters with a positive count, which is the number of different letters in the window. A window of length k is repeat-free exactly when that number is k.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- k > 26 can never be repeat-free: the code must still run and print 0, not crash.
- Checking each window with a fresh set is O(n · k).
