## Intuition
Mirroring swaps left and right at every node. You do not even need to build the mirror: its preorder is "node, then the mirror of the right subtree, then the mirror of the left subtree", which is just preorder with the two recursive calls swapped.

## Approach
1. At every node, swap `L[x]` and `R[x]` (the lesson’s `invert`).
2. Print the preorder of the result.

Equivalently, print preorder visiting the right child before the left. For `4 2 7 1 3 6 9` the mirror is `4 7 2 9 6 3 1` and its preorder is `4 7 9 6 2 3 1`.

## Why it works
By induction on height: the mirror of a single node is itself; the mirror of a tree with root r is r with the mirror of the right subtree on its left and the mirror of the left subtree on its right. Swapping the children at every node builds exactly that.

## Complexity
O(n) time and O(h) stack.

## Pitfalls
- Swapping only at the root moves the subtrees but does not mirror them inside.
- Swapping, then recursing on `L[x]` and `R[x]` is fine; reading the children before the swap and recursing on stale names is the classic bug in the other order.
