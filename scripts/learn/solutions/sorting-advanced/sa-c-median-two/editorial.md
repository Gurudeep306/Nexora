## Intuition
The merged order of two sorted lists comes out of a merge one value at a time. The value we want is the one placed at index ⌊(N − 1) / 2⌋, so merge until that index and stop.

## Approach
Run the merge loop with pointers i and j, taking the smaller front each step (a when b is used up, and b when a is used up). Count placed values; return the value placed at the target index.

For 1 3 8 and 2 7: N = 5, target 2. Placed: 1, 2, 3. Answer 3.

## Why it works
The merge produces the sorted order of all N values, so its k-th placed value is the value at index k of that order.

## Complexity
O(N) time and O(1) extra memory: about N / 2 steps. (A binary search on partitions answers in O(log min(n, m)), the classic hard version of this problem.)

## Pitfalls
- Guard against one list running out before the target is reached.
- With N even, the statement asks for the lower middle value, index ⌊(N − 1) / 2⌋.
