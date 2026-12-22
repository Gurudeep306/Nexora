## Intuition
Run the usual matching with a stack of **indices**. A `)` that finds the stack empty has no partner. Any `(` still on the stack at the end has no partner either. Those are exactly the brackets to delete.

## Approach
Walk the string. Push the index of each `(`. On `)`: pop if possible, otherwise mark this index for deletion. After the walk, mark every index left on the stack. Print the characters that are not marked; letters are never touched.

## Why it works
Each unmatched bracket needs to go or get a partner, and we may only delete, so at least that many deletions are needed. After deleting them, every remaining `)` had a partner before it and every remaining `(` had a partner after it, so the rest is balanced.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Deleting characters while scanning shifts indices; mark first, build the answer after.
- Leftover `(` must be removed too, not only stray `)`.
- Print `EMPTY` if everything is deleted.
