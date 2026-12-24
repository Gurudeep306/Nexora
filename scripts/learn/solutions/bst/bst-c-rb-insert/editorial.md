## Intuition
A red-black tree colours every node red or black and keeps two promises: no red node has a red child, and every path down to a missing child passes the same number of black nodes. Together they keep the longest path at most twice the shortest, so the height stays O(log n). A new key goes in red (that never changes any path's black count), so the only promise it can break is "no red under red", and that is repaired near the new node.

## Approach
Insert z as in a plain BST and colour it red. While z's parent p is red (then a grandparent g exists and is black):
1. Let u be the uncle (g's other child).
2. **Uncle red:** colour p and u black, g red, and continue from z = g (the problem may have moved up two levels).
3. **Uncle black, zig-zag** (z is p's inner child): rotate at p toward the outside, and let z be the old parent. Now it is a straight line.
4. **Uncle black, straight line:** colour p black and g red, then rotate at g away from z. The loop ends.
Finally colour the root black.

Sample `10 20 30 15 25 5 1`: 30 forms a straight line under 10, so 20 rotates up (black, with red 10 and 30). 15 has a red uncle 30: recolour, and the root turns back to black. 25 and 5 land under black parents. 1 has a red uncle 15: recolour, 10 turns red under the black root. Preorder `20B 10R 5B 1R 15B 30B 25R`.

## Why it works
Recolouring in step 2 keeps every path's black count (one black moves down from g to both its children) and pushes the only possible red-red pair up to g. Steps 3 and 4 are rotations, which keep the BST order; the final colouring of step 4 leaves the subtree with a black top and the same black count as before, with no red-red pair, so nothing above it can break. The loop climbs at most the height, and at most two rotations happen per insertion.

## Complexity
O(log n) per insertion: the height is at most 2·log₂(n + 1). Total O(n log n).

## Pitfalls
- In the zig-zag case, after rotating at the parent, continue with the **old parent** as z: it is now the lower node of the straight line.
- A missing uncle counts as black.
- Keep parent links correct during rotations, including the root changing.
