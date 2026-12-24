## Intuition
A max-heap of the window's values would answer each window instantly, but values must also leave, and a heap cannot delete from the middle. The trick: store each value with its index, and only throw an entry away when it is on top *and* outside the window. Old entries buried lower down never affect the answer.

## Approach
For i = 0 … n − 1:
1. Push (a[i], i).
2. Once i ≥ k − 1: while the top's index ≤ i − k, pop it. The top is now the window's maximum; record it.

For `9 3 1 2 6 4 2 1` and k = 3: the first window's top is 9@0; at i = 3 the top 9@0 is stale and is popped, leaving 3@1.

## Why it works
Every entry inside the window is in the heap, so the true maximum is in the heap. Every entry above it in the heap order is larger, so it must be outside the window and is popped. Entries outside the window but smaller than the maximum stay below it and do no harm.

## Complexity
Each index is pushed and popped at most once: O(n log n). The heap can hold up to n entries. (A monotonic deque does it in O(n); the heap version generalises to "maximum of the last k by any key".)

## Pitfalls
- Compare indices, not values, to decide staleness: equal values may have different ages.
- Check staleness only at the top, and repeat the check: several stale entries can sit on top in a row.
