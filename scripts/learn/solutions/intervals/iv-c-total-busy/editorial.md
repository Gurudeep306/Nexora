## Intuition
Covered length counts a part covered twice only once. Merge the overlapping segments first; the merged blocks are apart, so their lengths simply add up.

## Approach
Sort by start and merge as in "Merge intervals": keep a block [cs, ce] and stretch ce while the next start is ≤ ce. Each time a block closes, add ce − cs to the total. Add the last block at the end.

For [1, 5], [3, 7], [10, 12]: the blocks are [1, 7] and [10, 12], so the total is 6 + 2 = 8.

## Why it works
Merged blocks cover exactly the same points as the input segments, and no two blocks share more than a single point (they never even touch after merging, since touching blocks are merged). So the union's length is the sum of the blocks' lengths.

## Complexity
O(n log n) for the sort, O(n) for the walk, O(1) extra memory beyond the input.

## Pitfalls
- The total can reach 10⁹ and partial sums more, so use 64-bit integers.
- Adding every segment's length counts overlaps twice: merge first.
- A segment with s = e adds no length; the merge handles it like any other segment.
