## Intuition
An in-order walk visits left subtree, node, right subtree. Done with recursion, the call stack remembers where to come back to. Make that stack explicit and pause between nodes: the stack holds the nodes whose left side is being visited, and the top is always the next smallest node.

## Approach
- `pushLeft(x)`: push x, then its left child, then its left child, ... until null.
- Start with `pushLeft(root)`.
- `next`: pop x (the smallest remaining), then `pushLeft(x.right)`, and return x.
- `hasNext`: the stack is not empty.

## Why it works
The stack always holds a path of nodes, each one the left child of the one below it, whose left subtrees are not yet finished. The top has no unvisited left side, so it is the smallest value left. After visiting it, its right subtree comes next, starting from that subtree's leftmost node.

## Complexity
Each node is pushed and popped once, so `next` is $O(1)$ amortised; memory is $O(h)$.

## Pitfalls
- Push the **whole** left chain of the right child, not just the child.
- Build the tree by inserting in the given order; the shape (and so h) depends on that order.
- Extra `next` calls after the end print `NONE`.
