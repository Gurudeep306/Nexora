## Intuition
The tree can be a 2·10⁵-node chain, so recursion is out. **Morris traversal** walks the inorder with O(1) extra memory: before going into a left subtree, it makes that subtree's last inorder node (the predecessor) point back to the current node — a temporary "thread" — so the walk can return without a stack.

## Approach
`cur = root`, `seen = 0`. While `cur` exists:
1. No left child → visit `cur` (count it; if it is the k-th, print it and stop), then `cur = R[cur]`.
2. Otherwise find the predecessor `pre`: go left once, then right while the right link is neither empty nor `cur`.
   - `R[pre]` empty → set `R[pre] = cur` (thread), `cur = L[cur]`.
   - `R[pre] == cur` → remove the thread, visit `cur`, `cur = R[cur]`.

## Why it works
The predecessor is the last node printed before `cur` in inorder, so threading it to `cur` returns the walk to `cur` exactly when its left subtree is finished. Meeting the thread a second time tells you the left side is done, so `cur` is visited then, in inorder position, and the tree is restored.

## Complexity
O(n) time: each edge is walked at most a constant number of times while finding predecessors. O(1) extra memory. (An explicit stack also works in O(n) time and O(h) memory.)

## Pitfalls
- Stopping as soon as the k-th node is found leaves some threads in place; fine here, but in a library you must finish the walk (or undo them) to restore the tree.
- Forgetting to remove a thread: the walk loops forever.
