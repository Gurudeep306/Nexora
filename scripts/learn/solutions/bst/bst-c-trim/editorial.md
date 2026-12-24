## Intuition
If a node's key is below lo, the node and its whole left subtree are below lo too: only its right subtree can hold kept keys. Above hi, only its left subtree can. So an out-of-range node is replaced by its trimmed right (or left) subtree, and an in-range node keeps its place and trims both children.

## Approach
`trim(x)`:
1. While x is a node outside [lo, hi], move to `R[x]` if its key is below lo, else to `L[x]`. (Those nodes and the discarded sides vanish.)
2. If nothing is left, return none.
3. Otherwise set `L[x] = trim(L[x])`, `R[x] = trim(R[x])` and return x.

Call it on the root and print the preorder of the result. Sample: [33, 66] on `50 30 70 20 40 60 80 35 65`: 50 stays; 30 is too small so its right side (40, with 35) takes its place; 70 is too big so its left side (60, with 65) takes its place. Preorder `50 40 35 60 65`.

## Why it works
Every kept key keeps all its kept ancestors: a node is only removed together with the side that cannot contain kept keys, and its other side moves up into its place, which is exactly where the BST rule allows it (it was already on that side of every ancestor).

## Complexity
O(n): every node is visited at most once. The recursion depth is at most the height (≤ 2000).

## Pitfalls
- An out-of-range node's surviving subtree may itself start with out-of-range nodes: keep moving (the while loop) instead of stopping after one step.
- Bounds are inclusive.
