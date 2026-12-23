## Intuition
`popMax` takes a value out of the **middle** of the stack, which a plain stack cannot do. Keep two views of the same items: a stack (for order) and a max-heap (for the largest). Give every pushed item an id. Removing from one view just marks the id dead; the other view throws dead ids away when they reach its top. This is **lazy deletion**.

## Approach
- `push x`: new id; push `(x, id)` on the stack and into the heap ordered by value, then by id (larger id = nearer the top).
- Before reading, drop dead ids from the stack top and the heap top.
- `pop`: pop the stack, mark its id dead. `popMax`: pop the heap, mark its id dead.
- `top`/`peekMax`: read the cleaned tops.

## Why it works
Both views always contain every live item (plus some dead ones). Dead items are skipped before every read, so the tops are the true top and the true maximum. The tie-break by id picks the copy nearest the top.

## Complexity
$O(\log n)$ amortised per operation: each item is pushed and discarded at most once from each view.

## Pitfalls
- Searching the stack for the max on `popMax`: $O(n)$ per call.
- Forgetting the tie-break: with equal values, the one nearest the top must go.
- Keeping a size counter is easiest to answer `EMPTY`, since the views may still hold dead items.
