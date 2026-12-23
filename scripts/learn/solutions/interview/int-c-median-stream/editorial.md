## Intuition
Sorting after every mark is O(n² log n). The median only needs the middle, so split the marks into a lower half and an upper half: a **max-heap** for the lower half and a **min-heap** for the upper half. The lower median is the top of the max-heap.

## Approach
Push the new mark into the lower heap if it is ≤ the lower heap's top (or the lower heap is empty), else into the upper heap. Rebalance so the lower heap has the same size as the upper one or one more: move a top across when needed. Print the lower heap's top.

Example: `5 15 1 3 8` → `5 5 5 3 5`.

## Why it works
Invariant: every mark in the lower heap is ≤ every mark in the upper heap, and the lower heap holds ⌈count/2⌉ marks. Then its largest mark is at position ⌈count/2⌉ in sorted order, which is the median for an odd count and the lower middle for an even count. Inserting by comparing with the lower top keeps the order, and moving a heap's top to the other heap keeps it too.

## Complexity
O(log n) per mark, O(n) total memory.

## Pitfalls
- Without a max-heap built in (C++ `priority_queue` is one; Python's `heapq` is a min-heap), store negated values.
- Rebalancing in the wrong direction prints the upper median on even counts.
