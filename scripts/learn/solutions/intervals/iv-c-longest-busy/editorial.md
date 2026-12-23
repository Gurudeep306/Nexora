## Intuition
A stretch without a break is exactly one merged block: tasks that overlap or touch run on without a gap. So merge, and take the longest block.

## Approach
Sort by start and merge with the rule s ≤ ce (touching counts). Each time a block closes, compare ce − cs with the best so far. Check the last block too.

For [1, 3], [2, 6], [8, 10], [10, 15]: the blocks are [1, 6] (length 5) and [8, 15] (length 7). The answer is 7.

## Why it works
Merging produces maximal blocks: two different blocks have a real gap between them, so no stretch without a break can span two blocks, and each block itself is one stretch. The longest stretch is the longest block.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- Touching tasks ([8, 10] and [10, 15]) must merge: use ≤.
- A block's length is end − start, so a single task [3, 3] has length 0.
