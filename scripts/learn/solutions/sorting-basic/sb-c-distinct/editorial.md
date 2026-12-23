## Intuition
After sorting, all copies of a value form one block. Each block starts where a value differs from its left neighbour, so counting distinct values is counting block starts.

## Approach
Sort. Start with 1 (the first value starts a block). For i = 1 … n − 1, add 1 when a[i] ≠ a[i − 1].

For 7 3 9 3 1 7 4 9 7: sorted 1 3 3 4 7 7 7 9 9 has blocks 1, 3, 4, 7, 9, so 5.

## Why it works
In sorted order a value never reappears after a bigger one, so each distinct value is one contiguous block, and a block begins exactly where the value changes.

## Complexity
O(n log n) for the sort, O(n) for the scan. A hash set also gives O(n) expected time.

## Pitfalls
- Start the count at 1, not 0: the first value has no left neighbour.
