## Intuition
With n ≤ 20 there are at most about a million subsets, few enough to try them all. Adding up each subset from scratch costs n per mask; reusing a smaller mask’s sum costs 1.

## Approach
sum[0] = 0. For mask ≥ 1 let low be the index of its lowest set bit: sum[mask] = sum[mask & (mask − 1)] + a[low]. Count the masks (the empty one included) whose sum is S.

## Complexity
$O(2^n)$ time and memory.

## Pitfalls
- The empty subset counts when S = 0.
- The same value at two positions makes different subsets: we count by position.
