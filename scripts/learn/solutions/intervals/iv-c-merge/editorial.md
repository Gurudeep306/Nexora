## Intuition
Once the intervals are sorted by start, an interval can only overlap the block of intervals just before it. So one walk from left to right, keeping a single growing block, finds every merged interval.

## Approach
Sort by start. Keep the current block [cs, ce]. For each next interval [s, e]: if s ≤ ce it overlaps (both ends count), so set ce = max(ce, e). Otherwise the block is finished: print it later and start a new block [s, e]. After the loop, keep the last block.

For [1, 3], [2, 6], [8, 10], [15, 18]: [2, 6] stretches the block to [1, 6]; 8 > 6 starts [8, 10]; 15 > 10 starts [15, 18].

## Why it works
After sorting, suppose an interval overlaps some earlier block. Every interval between them starts no earlier than that block's start and no later than this interval's start, which is before the block's end. So overlaps never skip intervals, and comparing with the current block is enough. Taking the maximum end handles intervals that sit inside the block.

## Complexity
O(n log n) for the sort, O(n) for the walk. O(n) memory for the answer.

## Pitfalls
- Write ce = max(ce, e), not ce = e: [1, 10] then [2, 3] must stay [1, 10].
- Both ends are included, so s ≤ ce (not s < ce): [1, 4] and [4, 5] merge.
- Sort by start; sorting by end can put [1, 10] after [2, 3] and [4, 5], which then look apart.
