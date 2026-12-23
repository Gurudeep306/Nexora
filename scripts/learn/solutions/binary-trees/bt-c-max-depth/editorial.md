## Intuition
The deepest path from a node goes through the node and then down whichever child has the deeper path. So the depth of a tree is one more than the depth of its deeper subtree.

## Approach
`depth(x) = 0` when x is empty, otherwise `1 + max(depth(L[x]), depth(R[x]))`. Print `depth(root)`.

On `3 9 20 null null 15 7`: depth(9) = 1, depth(20) = 2, so depth(3) = 3.

## Why it works
By induction on subtree size: a longest root-to-leaf path from x is x followed by a longest path from one of its children, and the recursion takes the better child.

## Complexity
O(n) time, O(h) stack. A BFS that counts levels gives the same answer without recursion.

## Pitfalls
- Returning 1 for an empty tree: then a leaf gets depth 2.
- Depth in nodes, not edges, here.
