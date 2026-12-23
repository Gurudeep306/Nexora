## Intuition
Whether a node is good depends only on the largest value above it. Pass that number down as you walk: it is the one piece of information a child needs from its ancestors.

## Approach
`count(x, best)` where `best` is the largest value on the path above x:
1. Empty → 0.
2. `good = val[x] >= best ? 1 : 0`.
3. `best2 = max(best, val[x])`; return `good + count(L[x], best2) + count(R[x], best2)`.

Start with `count(root, −∞)`, so the root is always good.

On the sample `3 1 4 3 null 1 5`: 3 (root), the left 3 (path max 3), 4 and 5 are good; the two 1s are not. Answer 4.

## Why it works
`best` equals the maximum over the root-to-parent path by induction: the root's path is empty (−∞), and each child's path is its parent's path plus the parent.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Using `>` instead of `>=`: an equal value does not make a node bad.
- Starting `best` at 0 when values can be negative.
