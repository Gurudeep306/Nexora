## Intuition
Inorder visits a BST's keys in increasing order, so the k-th key it visits is the k-th smallest. For one query you can stop the walk at k; for many queries, walk once and keep the whole sorted list.

## Approach
1. Do an iterative inorder walk (go left as far as possible, take the node, go to its right child) and store the keys: they come out sorted.
2. Answer each query k with the k-th stored key.

With one query, stopping after k keys costs O(h + k). If the tree also changes between queries, store each node's subtree size: at a node with left size s, go left if k ≤ s, answer if k = s + 1, else go right with k − s − 1. That is O(h) per query.

Sample `50 30 70 20 40 60 80`: inorder `20 30 40 50 60 70 80`, so k = 4 gives 50.

## Why it works
By induction on the subtree, inorder lists everything in the left subtree (all smaller), then the node, then the right subtree (all larger), which is sorted order.

## Complexity
O(n·h) to build, O(n) for the walk, O(1) per query.

## Pitfalls
- k is 1-based.
- A recursive walk on a 2000-deep chain is fine here, but an explicit stack never overflows.
