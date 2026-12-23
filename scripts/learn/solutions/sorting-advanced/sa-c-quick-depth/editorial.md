## Intuition
The recursion depth of quick sort measures how lopsided its pivots are. Balanced pivots give depth about log₂ n; a pivot that is always the largest or smallest gives depth n − 1. Simulate the sort and track the depth of each active call.

## Approach
Use an explicit stack of (lo, hi, depth), starting with (0, n − 1, 1). Pop a range; if lo < hi, record its depth, partition with Lomuto (last value as pivot) and push both sides with depth + 1. Print the largest recorded depth, or 0 when n = 1.

For 1 2 3 4 5 6 7 8 the active ranges have lengths 8, 7, …, 2, at depths 1 to 7: answer 7.

## Why it works
The stack holds exactly the calls the recursive sort would make, each tagged with its depth, and the partitions happen in the same order on the same array, so the ranges are the same.

## Complexity
O(n²) in the worst case (sorted or all-equal input), fine for n ≤ 2000; O(n log n) on random input.

## Pitfalls
- A range with fewer than two values is not active: do not record its depth.
- Recursing directly in Python or JavaScript can overflow the stack at depth 2000; use your own stack.
