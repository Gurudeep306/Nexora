## Intuition
Next to every value on the stack, remember the minimum of everything at or below it. Pushing computes it from the one below in O(1); popping removes it along with the value; the top's stored minimum is the answer.

## Approach
Keep a second stack `mins`. push x → `mins.push(min(x, mins.top))` (just x if empty). pop → pop both. min → print `mins.top`.

Example: push 5, push 3 → mins 5, 3 → min 3; push 7 → mins 5, 3, 3 → min 3; pop → min 3.

## Why it works
The stack below a given entry never changes while that entry is on the stack, so the minimum stored with it stays correct until it is popped.

## Complexity
O(1) per operation, O(q) memory.

## Pitfalls
- A single "current minimum" variable breaks on pop: after removing the minimum you cannot know the previous one.
- Read operations line by line; the word decides whether a number follows.
