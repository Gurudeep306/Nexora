## Intuition
Checking every node by calling `height` again costs O(n²) on a long chain. Instead, let one bottom-up pass return the height **and** report trouble: a subtree that is unbalanced returns −1, and that −1 travels up to the root.

## Approach
`check(x)` returns the height of x's subtree, or −1 if it contains an unbalanced node:
1. Empty → 0.
2. `a = check(L[x])`, `b = check(R[x])`. If either is −1, or `|a − b| > 1`, return −1.
3. Return `1 + max(a, b)`.

The tree is balanced when `check(root) != −1`.

## Why it works
Each call sees its children's exact heights (or a failure), so it tests the balance rule at x with correct numbers. A failure anywhere below makes every ancestor return −1, so the root reports it.

## Complexity
O(n) time: every node is visited once. O(h) stack.

## Pitfalls
- Checking only the root: a tree with two equally tall but internally lopsided subtrees passes at the root and fails lower down.
- Calling `height()` inside the check at every node: O(n²) on chains.
