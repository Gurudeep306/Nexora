## Intuition
Insertion is a search that fails: walk down as if looking for the key, and where the walk falls off the tree, the key becomes a new leaf. Doing that for every key in order builds the tree; preorder then prints it top-down.

## Approach
1. The first key is the root.
2. For each next key, start at the root: go left if the key is smaller, right if larger, until the child on that side is missing; attach the key there.
3. Print the preorder (node, left subtree, right subtree) with an explicit stack: pop a node, print it, push its right child, then its left child.

For `50 30 70 20 40 60 80` the tree is perfect and the preorder is `50 30 20 40 70 60 80`. For `1 2 3 4` every key goes right: a chain, preorder `1 2 3 4`.

## Why it works
Each new key ends where any later search for it will look: at every node on its path, it went to the side the BST rule demands. So the rule holds for the new leaf and for all old nodes, and the tree stays a BST after every insertion.

## Complexity
Each insertion costs O(depth), so O(n·h) in total: O(n log n) for random orders, O(n²) for sorted input (h ≤ 2000 here keeps it fast). Preorder is O(n). The explicit stack avoids deep recursion on chains.

## Pitfalls
- Recursion depth: a sorted input makes a chain of 2000 nodes. Iterative walks are safer.
- Push the right child before the left one, so the left subtree comes out first.
