## Intuition
The minimum changes only when values are pushed or popped, and popping restores the stack to an older state. So store, next to every value, the minimum of the stack **at the moment it was pushed**. The top cell then always knows the current minimum.

## Approach
Each cell is a pair `(value, minSoFar)`. Push `x`: `minSoFar = min(x, top.minSoFar)` (or `x` on an empty stack). Pop removes the pair. `top` reads `.value`; `min` reads `.minSoFar`.

## Why it works
The cells below the top never change while the top exists. So the minimum of the whole stack is `min(top.value, minimum of the cells below)`, which is exactly what was stored when the top was pushed.

## Complexity
$O(1)$ per operation, $O(q)$ memory. (A second stack that only stores new minimums saves memory when values rarely drop.)

## Pitfalls
- A single `min` variable: after popping the minimum you cannot know the next one.
- With a second "minimums" stack, push on `x ≤ currentMin`, not `<`, or duplicates break pops.
