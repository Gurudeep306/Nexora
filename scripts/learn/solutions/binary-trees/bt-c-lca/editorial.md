## Intuition
Ask each subtree one question: "which of p and q do you contain?" The LCA is the first node, coming back up, where the answer from the left and the answer from the right are both "one of them" — p is on one side and q on the other. If x itself is p or q, then x is the answer for everything above it.

## Approach
`lca(x)`:
1. Empty → 0. If x holds p or q → return x.
2. `a = lca(L[x])`, `b = lca(R[x])`.
3. Both non-zero → x is the LCA, return x. Otherwise return whichever is non-zero.

On `3 5 1 6 2 0 8 null null 7 4` with p = 5, q = 4: the call at 5 returns 5 at once (4 is below it), the right side finds nothing, so the answer is 5.

## Why it works
Values are distinct and both exist. If p and q are in different subtrees of x, the two calls each return one of them and x is the deepest common ancestor. If x is p (or q), the other is in x's subtree or elsewhere; since it must be in the tree and an ancestor above x will see only x's report, returning x is right in both cases.

## Complexity
O(n) time, O(h) stack. For many queries use binary lifting (see "Many LCA queries").

## Pitfalls
- p = q: the answer is p itself, which the code handles.
- Comparing node numbers with values.
