## Intuition
"How many values are at least x?" does not combine from block sums or maximums. But a sorted list answers it for any x with one binary search. So keep every block of √n cells as a sorted copy: whole blocks are answered by binary search, loose cells one by one.

## Approach
1. B = ⌈√n⌉. Keep the array `a` as it is, and for every block a sorted copy of its values.
2. `1 i x`: in the sorted copy of block ⌊i / B⌋, remove one copy of the old `a[i]` and insert x at its sorted place (shift the other values); then set `a[i] = x`.
3. `2 l r x`: for loose cells at both ends compare `a[j] ≥ x` directly; for each whole block add `size − lower_bound(x)`, the number of values not smaller than x.

Sample: blocks of 3 over 5 1 8 | 3 9 2 | 7. For (1…7, x = 5): block 0 sorted is 1 5 8, which has 2 values ≥ 5; block 1 sorted 2 3 9 has 1; the loose 7 adds 1. Total 4.

## Why it works
Each sorted copy always holds exactly the multiset of its block's current values, because an update swaps one value for another in the right block. `lower_bound(x)` is the number of values smaller than x, so the rest are at least x.

## Complexity
An update shifts at most B values: O(√n). A query does O(√n) loose comparisons and up to √n binary searches of O(log n): O(√n · log n). Choosing B a bit larger, about √(n log n), balances the two, but ⌈√n⌉ is fast enough here.

## Pitfalls
- Remove only one copy of the old value: blocks can hold duplicates.
- The last block can be shorter than B; it is only ever handled as loose cells in a query, but its update must use its real length.
