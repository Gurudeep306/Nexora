## Intuition
The rooms needed equal the most meetings running at one moment. Mark +1 where a meeting starts and −1 where it ends; the running total at time t is the number of meetings in progress.

## Approach
D[s] += 1, D[e] −= 1 for each meeting [s, e). Scan the times in order, keep a running sum, and print its maximum.

For [0, 30), [5, 10), [15, 20): running totals 1 at 0, 2 at 5, 1 at 10, 2 at 15, 1 at 20, 0 at 30: two rooms.

## Why it works
At time t the running sum counts meetings with s ≤ t and subtracts those with e ≤ t, leaving those with s ≤ t < e. Because the intervals are half-open, a meeting ending at t and one starting at t cancel at the same index and never overlap, which matches the rule that a room freed at e can be reused at e. Any schedule needs at least the peak number of rooms, and giving each starting meeting any free room reaches it.

## Complexity
O(n + T) with T = 10⁶ time points (or O(n log n) by sorting the 2n events). O(T) memory.

## Pitfalls
- Processing a start before an end at the same time overcounts: [1, 4) and [4, 6) need one room. Netting both into D[4] avoids the issue.
- The answer is a peak, not the final total (which is always 0).
