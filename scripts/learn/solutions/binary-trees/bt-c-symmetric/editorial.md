## Intuition
A tree is symmetric when its left subtree is the mirror of its right subtree. Two trees are mirrors when their roots match, the outer pair (left of one, right of the other) are mirrors, and the inner pair are mirrors.

## Approach
`mirror(a, b)`:
1. Both empty → true; one empty → false.
2. Values differ → false.
3. Return `mirror(L[a], R[b]) && mirror(R[a], L[b])`.

The answer is `mirror(L[root], R[root])`.

## Why it works
Reflecting a tree swaps left and right at every level. So `b` is the reflection of `a` exactly when their roots are equal, `b`'s right side is the reflection of `a`'s left side, and `b`'s left side is the reflection of `a`'s right side. Induction on size finishes it.

## Complexity
O(n) time: each node is compared once. O(h) stack.

## Pitfalls
- Comparing `L[a]` with `L[b]` (that checks "same", not "mirror").
- Checking only that each level reads the same backwards using values: `[1, 2, 2, null, 3, null, 3]` has palindromic values with nulls dropped but is not symmetric. Compare the positions too.
