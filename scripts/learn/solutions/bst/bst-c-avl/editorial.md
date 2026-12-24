## Intuition
A plain BST fed sorted keys becomes a chain. An AVL tree stops that by keeping, at every node, the heights of the two subtrees within 1 of each other. An insertion changes heights only on the path it took, so walk back up that path, and at the first node that leans by 2, a rotation (or two) restores the balance without changing the sorted order.

## Approach
Insert recursively: `insert(x, k)` puts k into x's subtree and returns the subtree's new root.
1. Empty spot: create the node with height 1.
2. Otherwise insert into the correct child, then update `h[x] = 1 + max(h[left], h[right])`.
3. Let `bal = h[left] − h[right]`.
   - bal > 1 and k went left of the left child (left-left): rotate right at x.
   - bal > 1 and k went right of the left child (left-right): rotate left at the left child, then right at x.
   - bal < −1: the mirror cases (right-right: rotate left; right-left: rotate right at the right child, then left at x).
4. A right rotation at y lifts its left child x: y takes x's right subtree as its new left, and becomes x's right child. Heights of y, then x, are recomputed.

Sample `10 20 30 40 50 25`: 30 makes 10 lean right by 2 (right-right), so 20 is lifted. 50 makes 30 lean right (right-right again). 25 makes the root 20 lean right through 40 then left: right-left, so 40 turns first and then 20, and 30 ends at the root: height 3, preorder `30 20 10 25 40 50`.

## Why it works
Before the insertion every node was balanced; the new key raised heights by at most 1 along one path. At the lowest node that now leans by 2, the single or double rotation brings that subtree back to the height it had before the insertion, so no ancestor changes any more. Rotations only relink parents and children, keeping every key on the correct side, so the tree stays a BST. Balanced subtrees force height ≤ 1.44·log₂(n + 2).

## Complexity
O(log n) per insertion (the path is short and each rotation is O(1)), O(n log n) total. A plain BST on the sorted large test would need about n²/2 = 10⁸ steps.

## Pitfalls
- After a rotation, recompute the lower node's height before the upper one's.
- Pick the double rotation by the side of the child the key went to, not by the child's balance alone; for insertion both agree, but mixing rules leads to wrong trees.
- Return the new subtree root and link it into the parent.
