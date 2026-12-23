## Intuition
Preorder gives the root first and postorder last, but neither says where the left subtree ends. In a **full** tree a node with children has exactly two, so the value right after the root in the preorder must be the **left** child. Find that value in the postorder: everything up to it is the left subtree, which tells you its size.

## Approach
1. Store each value's position in the postorder.
2. `build(a, b, c)` handles the preorder slice `a..b` whose postorder starts at `c`:
   - one value → output it (a leaf);
   - `root = pre[a]`, `left root = pre[a + 1]`, `k = post position of left root − c + 1` (the left subtree's size);
   - `build(a + 1, a + k, c)`, output `root`, then `build(a + k + 1, b, c + k)`.
3. The output order is inorder.

On `1 2 4 5 3 6 7` / `4 5 2 6 7 3 1`: left root 2 ends at post position 2, so the left subtree has 3 nodes; inorder `4 2 5 1 6 3 7`.

## Why it works
In a full tree every inner node has a left child, which comes right after it in preorder, and that child's subtree ends exactly at the child itself in postorder. So `k` is exact, and both slices again describe full trees.

## Complexity
O(n) time with a hash map, O(h) stack.

## Pitfalls
- Without "full", a node with one child is ambiguous: `1 2` / `2 1` could be a left or a right child.
- Off-by-one in `k`: the left root's own position is the last of the left subtree's postorder.
