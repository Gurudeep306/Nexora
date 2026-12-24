## Intuition
Take courses in order of deadline (a course with an earlier deadline should not wait behind a later one). Add each course to the schedule; if the total time now passes its deadline, something must go, and the best thing to drop is the **longest** course taken so far: the count drops by one either way, but dropping the longest frees the most time for the future. A max-heap of durations finds it.

## Approach
1. Sort courses by last day.
2. For each (d, l): push d into a max-heap and add it to `time`. If time > l, pop the largest duration and subtract it.
3. The heap size is the answer.

For the first sample (sorted: (100,200), (1000,1250), (200,1300), (2000,3200)): time 100, 1100, 1300, then 3300 > 3200 so 2000 is dropped: 3 courses.

## Why it works
Invariant: after processing a prefix, the heap holds a largest possible set of courses from that prefix that fits, and among such sets one with the smallest total time. Adding the new course and dropping the longest keeps both properties: if the new set does not fit, the best you can do is keep the same count as before, and removing the longest course gives the smallest total time for that count. Running the kept courses in deadline order meets every deadline, since each check was against the latest deadline so far.

## Complexity
O(n log n). O(n) memory.

## Pitfalls
- Sort by deadline, not by duration.
- Total time can reach 10¹⁴: 64-bit.
- A course with d > l can never be taken; the method drops it automatically.
