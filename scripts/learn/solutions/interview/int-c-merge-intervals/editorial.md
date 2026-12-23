## Intuition
Comparing every pair of bookings is O(n²) and still needs repeated passes. **Sort by start time.** Then a booking can only merge with the block just before it: if it starts after that block ends, no later booking can bridge the gap backwards.

## Approach
Sort by (start, end). Keep a list of merged blocks. For each booking [l, r]: if l ≤ end of the last block, extend that block's end to max(end, r); otherwise start a new block. Print the count and the blocks.

Example: `[1,3] [2,6] [8,10] [15,18]` → `[1,6] [8,10] [15,18]`.

## Why it works
Invariant: after processing the first i bookings in sorted order, the list holds their merged blocks, disjoint and increasing. A new booking starts at or after every earlier start. If it starts after the last block's end, it is also after every earlier block, so it stands alone; otherwise it overlaps or touches the last block and must join it.

## Complexity
O(n log n) for sorting, O(n) for the sweep.

## Pitfalls
- Touching counts as overlapping here: use `l <= end`, not `l < end`.
- Extend with `max(end, r)`: a booking inside the block (`[1,10]` then `[2,3]`) must not shrink it.
