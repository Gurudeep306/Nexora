## Intuition
Level order hands you each level as one group, so summing a level is one loop over the group. Keep the best sum seen so far and where it was.

## Approach
Run the level-by-level BFS. For level k, add up its values. If this sum is **strictly** larger than the best so far (or it is the first level), remember `(k, sum)`. Print the remembered pair at the end.

On the sample `1 7 0 7 -8`: level sums are 1, 7, −1, so the answer is `2 7`.

## Why it works
Every level is summed exactly once, and the strict comparison keeps the first (smallest-numbered) level among ties, which is what the statement asks.

## Complexity
O(n) time, O(width) memory. A sum can reach 10⁵ · 10⁹ = 10¹⁴, so use 64-bit integers.

## Pitfalls
- Starting `best` at 0: when every value is negative the answer is negative.
- Using `>=`: that picks the last tied level, not the first.
- 32-bit sums overflow.
