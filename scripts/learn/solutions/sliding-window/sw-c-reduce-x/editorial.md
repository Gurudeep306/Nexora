## Intuition
Removing from both ends always leaves one middle block untouched. The removed values add to x exactly when the block left adds to total − x. Fewest removals means the longest such block, and with positive values "longest block with sum exactly target" is a window.

## Approach
target = total − x. If target < 0, print −1. Slide a window: add a[r], shrink while the sum exceeds target, and whenever the sum equals target record the length. If target = 0, the empty block counts (remove everything). Print n − longest, or −1 if no block was found.

For 1 1 4 2 3 with x = 5: target = 6, the block 1 1 4 has sum 6 and length 3, so 5 − 3 = 2 operations (remove 2 and 3 from the right).

## Why it works
Every choice of i left removals and j right removals leaves a[i..n − 1 − j], and every block arises this way. Values are positive, so for each r the loop leaves the only start whose sum could equal target (larger starts give smaller sums, smaller ones were too big).

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- x larger than the total: impossible, print −1.
- x equal to the total: the answer is n (the empty middle block).
