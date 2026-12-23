## Intuition
Postorder visits the left subtree, then the right subtree, then the node. The recursive definition is the algorithm: a tree is a node plus two smaller trees, so "print the tree" is "print the node and the two smaller trees, in this order".

## Approach
Write `dfs(x)`: if `x` is 0 (no node), return; otherwise do the three steps in postorder order. Collect the values in a list and print them once at the end.

On the sample `1 2 3 4 5 null 6` the walk prints the node root last.

## Why it works
By induction on the subtree size: `dfs` on an empty tree prints nothing, which is its postorder; for a node, the two recursive calls print the postorder of each subtree (smaller trees), and placing the node's own value root last matches the definition exactly.

## Complexity
O(n) time: every node is entered once and every empty child slot once. O(h) stack, at most 1000 frames here.

## Pitfalls
- Printing inside a loop with one `print` per value is slow in Python and Java: collect, then print once.
- Mixing up the three positions; the only difference between the orders is where the visit line sits.
- For trees deeper than about 10⁴ levels, recursion overflows: see "Inorder of a very deep tree".
