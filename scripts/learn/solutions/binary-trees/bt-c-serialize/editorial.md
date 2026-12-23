## Intuition
A plain preorder loses the shape. Adding a `#` for every empty child slot fixes that: now every node is followed by exactly its left part and its right part, each ending where its `#` markers say, so a reader can rebuild the tree without any other information.

## Approach
`ser(x)`: if x is empty, write `#`; otherwise write `val[x]`, then `ser(L[x])`, then `ser(R[x])`.

On `1 2 3 null null 4 5`: `1 2 # # 3 4 # # 5 # #`.

## Why it works
Every node writes one token and every empty slot one `#`, so a tree with n nodes writes n + (n + 1) tokens. The reading side ("Read a serialised tree") shows that the tokens determine the tree uniquely, which is what makes this a serialisation.

## Complexity
O(n) time and output size, O(h) stack.

## Pitfalls
- Leaving out the `#` for missing children: `1 2` could then be a left or a right child.
- Printing with one output call per token is slow in Python and Java: build the line first.
