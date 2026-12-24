## Intuition
A BST built from sorted input is a chain. To make it as short as possible you need not rotate anything: its inorder already lists the keys sorted, and a sorted list builds a perfectly balanced tree by taking the middle as the root, again and again.

## Approach
1. Build the tree and measure its height (the deepest node, found with a stack of (node, depth)).
2. Read the keys in inorder: they come out sorted.
3. Build the balanced tree from that list: the middle of each range is its root. Track the depth of each range to get the new height, and print the roots in preorder.

Sample `1 2 3 4 5 6 7`: a chain of height 7; the rebuilt tree has root 4, then 2 and 6: height 3, preorder `4 2 1 3 6 5 7`.

## Why it works
Inorder of a BST is sorted (so no sort is needed), and "middle as root" on a sorted list gives a valid BST whose two halves differ by at most one key everywhere, which reaches the minimum height ⌈log₂(n + 1)⌉.

## Complexity
O(n·h) to build the original tree, then O(n) for the inorder and O(n) for the rebuild. LeetCode's "Balance a Binary Search Tree" is this exact method.

## Pitfalls
- Recursion on the original chain can be 2000 deep: an explicit stack is safer.
- Use the lower middle, as the statement fixes it.
