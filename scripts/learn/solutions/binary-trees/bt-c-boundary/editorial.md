## Intuition
The boundary is three simple walks glued together: down the left edge, along the bottom (the leaves), and up the right edge. The only care needed is not to print a node twice: leaves belong to the bottom walk only, and the root is printed once at the start.

## Approach
1. If the root is a leaf, print it and stop.
2. Print the root.
3. **Left edge**: from the root's left child, while the node is not a leaf, print it and step to its left child (or right child if there is no left).
4. **Leaves**: a preorder walk printing every leaf, left to right.
5. **Right edge**: from the root's right child, while not a leaf, push the node and step right (or left if there is no right); print the pushed nodes in reverse.

On `1 2 3 4 5 6 7 null null 8 9`: root 1, left edge 2, leaves 4 8 9 6 7, right edge 3 — `1 2 4 8 9 6 7 3`.

## Why it works
Each part matches its definition in the statement, the leaf condition is checked in the two edge walks, and the root is excluded from all three walks, so no node appears twice.

## Complexity
O(n) time, O(h) memory.

## Pitfalls
- Printing a leaf as part of an edge and again among the leaves.
- When the root has no left child, the left edge is empty: do not start walking down the right side.
- A single-node tree prints the root once, not twice.
