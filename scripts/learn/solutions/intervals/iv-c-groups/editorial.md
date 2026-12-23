## Intuition
Intervals that share one point must all go to different groups, so we need at least as many groups as the most intervals sharing a point. That many is also enough, exactly as with meeting rooms.

## Approach
Sort the starts and the ends separately. Walk the starts in order with a pointer j into the ends. Before counting a start s, drop every interval whose end is < s: it is over before s. Then count the start. The largest count is the answer.

For [5, 10], [6, 8], [1, 5], [2, 3], [1, 10]: at point 5, the intervals [5, 10], [1, 5] and [1, 10] meet, and no point has more. Three groups.

## Why it works
The count after a start s is the number of intervals containing s: started at or before s and not yet ended before s. The deepest point is always some interval's start, so the maximum over starts is the most intervals sharing a point. A greedy assignment in start order (reuse a group whose last interval ended before s) never needs more groups than that, by the same argument as meeting rooms.

## Complexity
O(n log n) for the sorts, O(n) for the sweep.

## Pitfalls
- Closed ends: [1, 3] and [3, 5] meet at 3. Drop an interval only when its end is strictly less than s.
- This is the meeting-rooms answer with the tie rule reversed.
