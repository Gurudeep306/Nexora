## Intuition
In a BST you know where both keys live without searching for them: if both are smaller than the node, their meeting point is on the left; if both are larger, on the right. The first node where they split (or that equals one of them) is the lowest common ancestor.

## Approach
For each query (p, q), start at the root:
1. If p and q are both smaller than the key, go left.
2. If both are larger, go right.
3. Otherwise stop: this node is the LCA.

Sample (35, 45) on `50 30 70 20 40 60 80 35 45`: both < 50, go left; both > 30, go right; 35 < 40 < 45: the answer is 40. For (30, 40), at 30 one key equals the node: the answer is 30.

## Why it works
While both keys are on the same side, every common ancestor is on that side too, so the walk never passes the LCA. At the split node, p and q are in different subtrees (or one is the node itself), so no deeper node is an ancestor of both.

## Complexity
O(h) per query, no recursion and no extra memory. The general binary-tree LCA needs a full O(n) search instead.

## Pitfalls
- A node is its own ancestor: when p equals the key, stop.
- p and q may be equal.
