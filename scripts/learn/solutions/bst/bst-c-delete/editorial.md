## Intuition
Removing a leaf is easy, and a node with one child can simply be replaced by that child. A node with two children cannot leave a hole, so it borrows a key that can sit in its place without breaking the order: its inorder successor, the smallest key on its right. That successor never has a left child, so removing it from its old spot is one of the easy cases.

## Approach
1. Walk down to the node z holding x, remembering its parent.
2. If z has two children: walk to its right child, then left as far as possible, remembering the parent; that is the successor s. Copy s's key into z, and splice s out by linking its parent to s's right child.
3. Otherwise let c be z's only child (or none) and link z's parent (or the root) to c.
4. Print the preorder from the (possibly new) root, or `EMPTY`.

Sample: deleting 30 from `50 30 70 20 40 60 80 35 45`. 30 has two children; its successor is 35 (right to 40, then left). 35 is copied up and the old 35 leaf removed: preorder `50 35 20 40 45 70 60 80`.

## Why it works
The successor's key is larger than everything in z's left subtree (it came from the right) and smaller than everything else on the right (it was the minimum there), so it satisfies the BST rule at z's position. Splicing out a node with at most one child keeps every other node's left and right sides unchanged, so the rule holds everywhere.

## Complexity
O(h) per deletion: one walk down to z and one walk down to its successor. Building costs O(n·h); printing O(n).

## Pitfalls
- When the successor is z's own right child, it hangs on z's right, not on its parent's left.
- Deleting the root changes the root.
- A deletion can empty the tree: print `EMPTY`.
