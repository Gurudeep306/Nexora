## Intuition
Keep the values seen so far sorted, one insertion per arrival. The median is then just the middle cell.

## Approach
After inserting the t-th value (t counted from 1), the sorted list has t values; print the one at index (t − 1) / 2, which is the middle for odd t and the smaller middle for even t.

For 5 15 1 3: lists 5 → 5 15 → 1 5 15 → 1 3 5 15, medians 5 5 5 3.

## Why it works
Insertion keeps the list sorted, and index (t − 1)/2 of a sorted list of t values is the lower median by definition.

## Complexity
O(n²) worst case with n ≤ 2000. Two heaps (a later chapter) do it in O(n log n).

## Pitfalls
- For an even count, print the smaller middle value, index (t − 1)/2, not t/2.
