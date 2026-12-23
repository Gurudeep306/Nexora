## Intuition
Group sizes only grow, and only when two groups merge. So the largest group so far can only change at a merge, and then the new candidate is exactly the merged group.

## Approach
Union-find with a `size` per root. Keep `best`, starting at 1. When a link merges two roots a and b, the new root's size is `size[a] + size[b]`; update `best` with it. Print `best` after each link.

## Why it works
A group that is not touched by a link keeps its size, and the maximum over all groups can only rise through the one group that just grew. So comparing with the merged size alone keeps `best` correct.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Starting `best` at 0: with no merges yet, every user is a group of 1.
- Reading the size from a non-root node: only roots hold correct sizes.
