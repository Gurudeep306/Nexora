## Intuition
If every value is at most k cells from home, then any value has at most k bigger values in front of it. Insertion sort shifts a key once per bigger value in front, so each key shifts at most k times.

## Approach
Run insertion sort. Total work is O(n · k), here at most about 2·10⁶. A library sort, O(n log n), also works; a min-heap of size k + 1 is the other classic answer.

For 3 1 2 6 4 5 with k = 2: each key slides at most 2 cells, giving 1 2 3 4 5 6.

## Why it works
Let a key stand at position i. Every value whose home is below i − k must stand somewhere below i (it is within k cells of home), and all of those belong before the key. That accounts for at least i − k of the i values in front of the key, so at most k of them can be bigger than it. Insertion sort shifts a key once per bigger value in front, so at most k times.

## Complexity
O(n · k) time, O(1) extra memory.

## Pitfalls
- Read the whole array before sorting; k only bounds the work.
