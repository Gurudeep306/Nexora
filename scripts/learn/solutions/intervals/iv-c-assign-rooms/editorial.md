## Intuition
Two heaps do the bookkeeping. One holds the busy rooms by the time they free up, so we know which rooms have become free by a meeting's start. The other holds the free room numbers, so the lowest one is always on top.

## Approach
Order meetings by start, ties by input index. For each meeting [s, e): pop every busy room whose end is ≤ s and push its number onto the free heap. If the free heap has a room, take the smallest number; otherwise open room count + 1. Record the room, and push (e, room) onto the busy heap. Print the count and the rooms in input order.

For [5, 10), [1, 4), [3, 9), [4, 6): order [1, 4), [3, 9), [4, 6), [5, 10). [1, 4) opens room 1; [3, 9) opens room 2; at 4, room 1 is free, so [4, 6) takes 1; at 5 no room is free, so [5, 10) opens room 3.

## Why it works
At each start, the busy heap is popped up to s, so the free heap holds exactly the rooms whose last meeting ended at or before s: the rooms the rules call free. Taking its minimum is the lowest-numbered free room. A new room opens only when every room is busy, so the count equals the largest number of meetings running at once, the fewest possible.

## Complexity
O(n log n): each meeting enters and leaves each heap at most once.

## Pitfalls
- Free a room when its end is ≤ s (half-open), before choosing.
- Equal starts follow input order, so sort by (start, index).
- Scanning all rooms for each meeting is O(n²): too slow for 2·10⁵.
