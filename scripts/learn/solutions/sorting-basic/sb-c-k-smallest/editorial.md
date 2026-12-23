## Intuition
The k smallest values in order are the first k cells of the sorted array.

## Approach
Sort and print a[0 … k − 1]. For a small k you could instead run k rounds of selection sort, O(n · k), or keep a heap of size k, O(n log k).

For 8 3 9 1 7 4 6 2 with k = 3: sorted 1 2 3 4 6 7 8 9, so 1 2 3.

## Why it works
After sorting, the first k cells hold k values each no larger than any value after them, in non-decreasing order.

## Complexity
O(n log n) time.

## Pitfalls
- Repeats count separately: 5 5 5 with k = 2 prints 5 5.
