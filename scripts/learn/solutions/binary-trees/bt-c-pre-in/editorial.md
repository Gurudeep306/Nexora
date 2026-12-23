## Intuition
Preorder starts with the root. In the inorder, that root splits the values into its left subtree (everything before it) and its right subtree (everything after). The rest of the preorder lists the whole left subtree first, then the right subtree, so the same rule applies again on each side.

## Approach
1. Store each value's position in the inorder (a hash map, or sorted pairs and binary search).
2. `build(lo, hi)` handles the inorder slice `lo..hi`, taking roots from the preorder with a shared pointer `p`:
   - empty slice → return;
   - `root = pre[p++]`, `m = position of root`;
   - `build(lo, m − 1)`, `build(m + 1, hi)`, then output `root`.
3. The outputs come out in postorder, so no tree needs to be stored.

On pre `3 9 20 15 7`, in `9 3 15 20 7`: root 3 splits `9 | 15 20 7`; the postorder is `9 15 7 20 3`.

## Why it works
The preorder of a subtree is its root, then its left subtree's preorder, then its right's. Building the left slice first consumes exactly the left subtree's part of the preorder (it has `m − lo` values), so the pointer is at the right subtree's root when the right call starts. Emitting after both children gives postorder.

## Complexity
O(n) time with a hash map (O(n log n) with binary search), O(n) memory, O(h) stack.

## Pitfalls
- Searching the inorder linearly for each root: O(n²) on a chain.
- Building the right side first while reading preorder from the front.
- This needs distinct values; with duplicates the split point is ambiguous.
