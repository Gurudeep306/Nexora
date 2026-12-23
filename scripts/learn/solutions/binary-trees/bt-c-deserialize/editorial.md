## Intuition
Read the tokens with the same recursion that wrote them. Whoever wrote `ser(x)` wrote x's value, then the left part, then the right part — so `read()` takes one token: `#` means "no node here", a number means "a node with this value, whose left part and right part come next".

## Approach
1. `read()`: take the next token. If it is `#`, return "no node". Otherwise create a node with that value, set its left child to `read()` and its right child to `read()`, and return it.
2. Call `read()` once for the root, then print the tree level by level with BFS.

On `1 # 2 # #`: node 1, its left is `#`, its right is node 2 with two `#` children.

## Why it works
By induction on the tree: the tokens of a subtree are exactly its root, then its left subtree's tokens, then its right's; `read()` consumes precisely one subtree's tokens and returns that subtree, so the next call starts at the right place.

## Complexity
O(m) time, O(h) stack, O(n) memory for the nodes.

## Pitfalls
- Reading the left and right children in the wrong order.
- Splitting on single spaces only: tokens may be separated by any whitespace.
