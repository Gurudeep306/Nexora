## Intuition
Handle meetings in order of start time. When one starts, any room whose meeting has already ended can be reused, and the room most likely to be free is the one that frees up earliest. Keep the end times of busy rooms in a min-heap: its root answers "has any room finished?" in O(1).

## Approach
1. Sort meetings by start.
2. For each meeting (s, e): pop every end time ≤ s (those rooms are free), push e, and record the heap size.
3. The answer is the largest heap size seen.

For the first sample the heap grows to 3 when 15–20 starts while 0–30, 10–25 are still running.

## Why it works
After processing a meeting starting at s, the heap holds exactly the meetings that are still running at time s (they started at or before s and end after s). Its size is the number of rooms in use at that moment, and some moment needs as many rooms as the largest number of meetings running at once; that number is also enough, because a room is reused as soon as it is free.

## Complexity
O(n log n) for the sort and the heap. O(n) memory.

## Pitfalls
- End times equal to the start free the room: use ≤, because intervals are half-open.
- Popping only one free room per meeting gives the same answer here, but popping all keeps the heap size equal to "rooms in use", which is easier to reason about.
- A sweep over sorted start and end times (two pointers) is an O(n log n) alternative without a heap.
