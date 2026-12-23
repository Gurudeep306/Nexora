## Intuition
Recursion keeps the path from the root on the call stack. In a 2·10⁵-node chain that path has 2·10⁵ calls, which overflows Python’s limit and the default Java and JavaScript stacks. Keep the path in your own stack instead: the array grows on the heap, which has plenty of room.

## Approach
`cur = root`. Repeat while `cur` exists or the stack is non-empty:
1. Push `cur` and go left until `cur` is 0.
2. Pop a node, print it, and set `cur` to its right child.

## Why it works
Invariant: the stack holds, from bottom to top, the nodes whose left subtree is being printed right now, and nothing to the left of the top node is unprinted. When the walk can go no further left, the top node has an empty or finished left side, so it is next in inorder. After printing it, its right subtree comes next, and that is where `cur` goes.

## Complexity
O(n) time: each node is pushed and popped exactly once. O(h) memory for the stack, up to n on a chain, but on the heap. Morris traversal gets O(1) extra memory.

## Pitfalls
- Recursion in Python, even with a raised limit, can crash the interpreter on a 2·10⁵-deep chain.
- Use fast output: 2·10⁵ separate prints are slow.
