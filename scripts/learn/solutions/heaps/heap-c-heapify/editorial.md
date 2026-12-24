## Intuition
A single node is already a heap, and every leaf is a single node. If both subtrees of a node are heaps, one sift-down of the node makes its whole subtree a heap. So work from the last parent back to the root: by the time you reach a node, its subtrees are already done.

## Approach
1. For i = ⌊n/2⌋ − 1 down to 0: sift a[i] down (step to the smaller child, right only if strictly smaller; swap only if the child is strictly smaller), counting swaps.
2. Print the total and the array.

For `9 4 7 1 8 2 6 3 5`: i = 3 does nothing, i = 2 makes one swap, i = 1 two, i = 0 three: 6 swaps and `1 3 2 4 8 7 6 9 5`.

## Why it works
Invariant: before processing i, every node j > i roots a heap. Leaves satisfy it from the start. Processing i joins two heaps under a[i] with one sift-down, which (as in pop) yields a heap rooted at i. At i = 0 the whole array is a heap.

## Complexity
O(n) time: a node at height h sinks at most h levels, and only n / 2ʰ⁺¹ nodes have height h, so the total is at most Σ h·n/2ʰ⁺¹ = n. O(1) extra memory.

## Pitfalls
- Start at ⌊n/2⌋ − 1, the last index with a child; starting at n − 1 is correct but wastes time.
- Going from 0 upward does **not** work: a node's subtrees must be heaps before it sinks.
- Swap counts can exceed 2³¹ only for huge n; a 64-bit counter is safe.
