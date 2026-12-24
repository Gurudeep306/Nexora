## Intuition
If every value is at most k places from its sorted position, the smallest value must be among the first k + 1 entries. After writing it out, the next smallest is among the remaining entries of the next window, and so on. A min-heap of k + 1 values slides along the array and always holds the next answer.

## Approach
1. Push the first min(k + 1, n) values into a min-heap.
2. For each further value: pop the minimum to the output, then push the value.
3. Pop everything that remains.

For `3 1 2 6 4 5 9 7 8` with k = 2, the heap starts as {3, 1, 2}: pop 1, push 6; pop 2, push 4; …

## Why it works
The value that belongs at sorted position i sits at an index ≤ i + k. When the output has i values, the heap has seen indices up to i + k, so it contains the value for position i; every unseen value belongs at position > i. Hence the heap's minimum is the right next value.

## Complexity
O(n log k) time, O(k) extra memory. For small k this beats O(n log n).

## Pitfalls
- The window is k + 1 values, not k.
- k = 0 means the array is already sorted: the method still works with a heap of one.
