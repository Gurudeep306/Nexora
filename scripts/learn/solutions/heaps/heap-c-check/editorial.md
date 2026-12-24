## Intuition
The heap rule links each entry to exactly one other entry, its parent at ⌊(i − 1) / 2⌋. So the whole array is a heap exactly when every one of those n − 1 parent–child pairs is in order. Check them from left to right and stop at the first broken pair.

## Approach
1. For i = 1 … n − 1, compare a[i] with a[(i − 1) / 2].
2. The first i with a[i] < a[parent] is the answer: print `NO i`.
3. If no pair breaks, print `YES`.

For `1 3 2 7 4 5 9 8 6`, every pair is fine until i = 8: its parent is index 3, and 6 < 7.

## Why it works
The definition of a min-heap is exactly the n − 1 conditions a[i] ≥ a[parent(i)]. Checking them in increasing i finds the smallest failing index, which is what the output asks for.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Equal values are allowed: use `<`, not `≤`.
- Checking a[i] against a[2i + 1] from the parent side also works, but then the smallest *child* index that fails is not necessarily found first unless you scan children in order.
