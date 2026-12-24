## Intuition
Checking each node against its parent is not enough: in `50 30 70 20 55`, 55 is a fine right child of 30 but sits in 50's left side. The rule is about whole subtrees. A clean way to test all of it at once: a tree is a BST exactly when its inorder is strictly increasing.

## Approach
1. Walk the tree in inorder with an explicit stack (go left as far as possible, take a node, then go to its right child).
2. Compare each value with the previous one; if it is not strictly larger, answer `NO`.
3. If the walk ends, answer `YES`.

The other classic method carries a window down the tree: the root may be anything, a left child must lie in (low, parent), a right child in (parent, high). Both are O(n).

## Why it works
Inorder lists the left subtree, then the node, then the right subtree. If the tree is a BST, induction on the subtree shows that list is sorted. Conversely, if the list is strictly increasing, every key in a node's left subtree comes before it (so is smaller) and every key in its right subtree after it (so is larger): the BST rule.

## Complexity
O(n) time, O(h) extra memory for the stack.

## Pitfalls
- Only comparing with the parent (the sample's second tree passes that test but is not a BST).
- Duplicates are not allowed: use strictly increasing.
- With the window method, values can be ±10⁹, so start the window with 64-bit infinities, not `INT_MIN`/`INT_MAX`.
