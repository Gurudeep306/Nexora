## Intuition
Whether a subtree is a BST depends only on its two children: both must be BSTs, everything on the left must be below the node, and everything on the right above it. So each node needs four facts from its children: is it a BST, its size, its smallest value and its largest value. Compute them bottom-up, children first.

## Approach
Process nodes in postorder. For node x with children l and r:
1. x is a BST if each existing child is a BST, `max(l) < val[x]` and `min(r) > val[x]`.
2. `size[x] = 1 + size[l] + size[r]`, `min[x] = min(val[x], min[l])`, `max[x] = max(val[x], max[r])`.
3. If x is a BST, update the answer with `size[x]`.

A postorder without recursion: push the root; repeatedly pop a node, record it, push its left then its right child; the recorded list reversed is a valid children-first order.

Sample `10 5 15 1 8 null 7`: the subtree at 5 (1, 5, 8) is a BST of size 3; at 15 the right child 7 is smaller than 15, so it is not; the whole tree is not either. Answer 3.

## Why it works
For a BST it suffices to compare a node with the largest key of its left subtree and the smallest of its right subtree: if those satisfy the rule, every key on that side does. The children's facts are already final when the node is processed, so one pass decides every subtree.

## Complexity
O(n) time and memory.

## Pitfalls
- A subtree is a node with **all** its descendants; you cannot drop a bad grandchild.
- Use strict comparisons: equal values break the BST.
- Checking each node only against its children misses deep violations; the min and max carry that information up.
