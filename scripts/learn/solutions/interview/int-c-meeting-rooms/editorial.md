## Intuition
The rooms needed is the largest number of classes running at the same moment. Turn each class into two events, +1 at its start and −1 at its end, and sweep through time keeping a running count.

## Approach
Make the events `(s, +1)` and `(e, −1)`. Sort by time, and at equal times put the −1 first (a class ending at 11 frees its room for one starting at 11). Sweep, adding each event; the largest running value is the answer.

Example: classes 9–12, 10–11, 11–13, 12–14, 9–10 need 2 rooms.

## Why it works
After processing every event up to time t (ends before starts at t), the running sum equals the number of classes with s ≤ t < e, the classes in progress at t. The count of rooms needed is at least the peak, and the peak is enough: greedily give each starting class any room freed so far (that is what a min-heap of end times does), and you never need more rooms than are busy at once.

## Complexity
O(n log n) time for the sort, O(n) memory.

## Pitfalls
- Starts before ends on a tie counts 11–13 and 9–11 as overlapping, one room too many.
- Counting overlapping *pairs* is not the same as the peak.
