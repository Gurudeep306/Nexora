## Intuition
Each shape is a different kind of rule. **Full** is about each node on its own (0 or 2 children). **Perfect** is about counting: a tree of height h is perfect exactly when it has $2^h - 1$ nodes. **Complete** is about the level order: if you list every child slot in BFS order, all the real nodes must come before the first empty slot.

## Approach
1. Full: check `(L[i] == 0) == (R[i] == 0)` for every node.
2. Complete: run BFS. For each popped node look at its left slot, then its right slot. Remember when you first meet an empty slot; meeting a real child after that means the tree is not complete.
3. Perfect: compute the height h (in nodes) and test `n == 2^h − 1`. With n ≤ 10⁵, a perfect tree has h ≤ 17, so compare only when h < 60 to avoid overflow.

## Why it works
In a complete tree the nodes occupy exactly the first n positions of the level order (heap numbering), so the empty slots are all at the end. Conversely, if no real node follows an empty slot, each level is filled left to right before the next starts. Perfect: a tree of height h has at most $2^h - 1$ nodes, with equality only when every level is full.

## Complexity
O(n) time for each check, O(n) memory for the queue.

## Pitfalls
- A complete tree need not be full (a last level ending in a single left child), and a full tree need not be complete.
- Stopping the BFS at the first empty slot is wrong: you must keep looking for a real node after it.
- `1 << h` overflows for a deep chain; guard the comparison.
