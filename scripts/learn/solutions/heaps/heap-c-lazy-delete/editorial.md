## Intuition
Searching a heap for x costs O(n), so deleting it directly is slow. But a deleted value only matters when it would be *reported*, and that can only happen when it reaches the top. So write the deletion down in a "to delete" count and clean the top just before answering.

## Approach
Keep a min-heap and a hash map `dead` from value to pending deletions.
- `add x`: push x.
- `del x`: dead[x] += 1.
- `min`: while the heap is not empty and dead[top] > 0, decrement dead[top] and pop. Then print the top, or EMPTY.

## Why it works
Invariant: the multiset equals the heap's contents minus the pending deletions. Popping a top value with a pending deletion keeps it true. After cleaning, the top is a live value, and every live value is in the heap, so the top is the live minimum. Since copies of a value are interchangeable, it does not matter which copy is removed.

## Complexity
Every pushed value is popped at most once, so all operations together cost O(q log q) amortised. Memory O(q).

## Pitfalls
- Count deletions; a boolean "deleted" flag breaks when a value appears more than once.
- Clean before every read of the top, not only after deletions.
- If you also need the size, keep a separate counter of live values.
