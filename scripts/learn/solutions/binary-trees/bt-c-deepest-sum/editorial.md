## Intuition
Level order visits the deepest level last. Sum every level as it goes by and keep only the most recent sum: when the loop ends, that is the deepest level's.

## Approach
Run the level-by-level BFS. On each level set `last = sum of the level's values`. Print `last` after the loop.

On the sample the deepest level is level 4, holding 7 and 8: answer 15.

## Why it works
The loop runs once per level, in increasing depth, so the final assignment comes from the deepest level.

## Complexity
O(n) time, O(width) memory. Sums reach 10¹⁴: use 64-bit integers.

## Pitfalls
- Summing all leaves: leaves can sit on shallower levels too.
- 32-bit overflow.
