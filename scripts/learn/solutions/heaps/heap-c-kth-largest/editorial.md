## Intuition
Keep the k largest values seen so far in a **min**-heap. Its root is the smallest of them, the k-th largest so far, and the only one that a bigger newcomer can push out. After the last value, the root is the answer.

## Approach
1. For each x: if the heap has fewer than k values, push x; else if x > root, replace the root with x (pop, push).
2. Print the root.

For `3 1 5 12 2 11 9 7` and k = 3 the heap ends with {9, 11, 12}: the answer is 9.

## Why it works
Invariant: after processing a prefix, the heap holds the k largest values of that prefix (or all of them, if fewer than k). A new value x belongs to the new top k exactly when it beats the current k-th largest, the root; then the root drops out. Duplicates are counted separately because each copy is its own entry.

## Complexity
O(n log k) time, O(k) memory.

## Pitfalls
- The k largest need a *min*-heap; a max-heap of size k would throw away the large values.
- With `x ≥ root` instead of `x > root` the answer is the same, just with extra work.
- Quickselect gives O(n) on average if the whole array is in memory.
