## Intuition
Reuse a room as soon as it is free; open a new room only when every room is busy. The room that frees earliest is the only one worth checking, and a min-heap of end times always has it on top.

## Approach
Sort meetings by start. Keep a min-heap of the end times of rooms in use. For each meeting [s, e): if the heap's smallest end is ≤ s, that room is free, so pop it. Push e. The heap's final size is the number of rooms.

The same answer comes from sorting starts and ends separately: walk the starts in order with a pointer j into the ends; if E[j] ≤ the current start, a room was freed in time (j moves on); otherwise a new room opens.

For [0, 30), [5, 10), [15, 20): room 1 takes [0, 30); [5, 10) needs room 2; [15, 20) reuses room 2, free since 10. Two rooms.

## Why it works
The heap only grows when every room is busy at time s, so at that moment the number of rooms equals the number of meetings running: that many rooms are necessary. It never grows otherwise, so it is also enough. The answer equals the largest number of meetings running at once.

## Complexity
O(n log n) for the sort and the heap.

## Pitfalls
- Half-open: a room whose meeting ends at s is free at s, so test ≤.
- Sort by start; with the heap, the order of the ends does not matter.
