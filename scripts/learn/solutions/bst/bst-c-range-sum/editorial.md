## Intuition
Most of the tree is usually outside [lo, hi], and the BST rule lets you see that without looking inside: if a node is below lo, its whole left subtree is too; if it is above hi, its whole right subtree is too. Only nodes inside the range send the walk both ways.

## Approach
For each query, walk with a stack from the root:
1. A node below lo: continue with its right child only.
2. A node above hi: continue with its left child only.
3. A node inside: add its key, continue with both children.

Sample [35, 65] on `50 30 70 20 40 60 80`: 50 is in (add), 30 is below (only its right, 40: add), 70 is above (only its left, 60: add), and 20 and 80 are never visited. 40 + 50 + 60 = 150.

## Why it works
The skipped subtrees contain only keys on the wrong side of the range, by the BST rule. Every node inside the range is reached, since its ancestors in the range send the walk both ways and the others send it toward the range.

## Complexity
O(h + m) per query, where m is the number of keys in the range (plus the boundary paths). Building O(n·h). With many queries on a fixed tree, prefix sums over the inorder answer each in O(log n).

## Pitfalls
- The sum can reach 10¹⁴: use 64-bit integers.
- Inclusive bounds.
