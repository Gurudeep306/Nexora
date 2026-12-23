## Intuition
Two separate conditions: the tree must be a BST, and every node must be balanced. The first is the inorder test (strictly increasing). The second needs every subtree's height, which children report to their parent bottom-up.

## Approach
1. Walk in inorder; if the values are not strictly increasing, answer `NO`.
2. Compute heights children first (a reversed node-right-left preorder is such an order): `h[x] = 1 + max(h[left], h[right])`, with h = 0 for a missing child.
3. If some node has `|h[left] − h[right]| > 1`, answer `NO`; else `YES`.

Sample 2 `20 10 30 5 null null null 1`: a BST, but 10 has a left side of height 2 and no right side: `NO`.

## Why it works
The inorder test is exactly the BST rule (see "Validate a BST"), and the height condition is checked at every node with exact heights, which is the AVL definition.

## Complexity
O(n) time and memory.

## Pitfalls
- Balanced is not enough: the values must also be in BST order.
- Checking only the root's balance misses imbalances deeper down.
- Recomputing heights from scratch at every node is O(n²); compute them once, bottom-up.
