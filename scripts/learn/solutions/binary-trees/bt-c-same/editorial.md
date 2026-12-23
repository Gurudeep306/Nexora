## Intuition
Two trees are the same exactly when their roots match and their left subtrees are the same and their right subtrees are the same. That sentence is already a recursive function.

## Approach
`same(x, y)`:
1. If both are empty, return true. If exactly one is empty, return false.
2. If the values differ, return false.
3. Return `same(left of x, left of y) && same(right of x, right of y)`.

Read the second tree into its own arrays and call `same(1, 1)`.

## Why it works
By induction on the size of the smaller tree. Empty trees are equal only to empty trees. For two nodes, the definition of "same shape and same values in the same places" splits into the root's value and the same condition on each side, which the recursive calls decide.

## Complexity
O(min(|A|, |B|)) time: the walk stops at the first difference and never goes deeper than the smaller tree. O(h) stack.

## Pitfalls
- Comparing traversals alone: `[1, 2]` and `[1, null, 2]` have the same preorder `1 2` but different shapes.
- Comparing node numbers instead of values: numbering is arbitrary.
