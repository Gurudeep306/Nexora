## Intuition
Flattening everything first works, but an iterator should do only the work each `next` needs. Keep a stack of positions: "I am at index i of this list". The top is where we are reading now; when it meets a sub-list, push the sub-list; when a list runs out, pop it and carry on in its parent.

## Approach
Parse the text into nested lists (a stack of open lists while reading characters). Then:
- `hasNext`: while the stack is not empty, look at the top `(list, i)`. If `i` is past the end, pop. If `list[i]` is a list, move `i` on and push `(list[i], 0)`. If it is a number, stop: there is a next value.
- `next`: call `hasNext`, then return `list[i]` from the top and move `i` on.

## Why it works
The stack holds exactly the path from the outer list down to the current position, like the call stack of a recursive walk. Empty lists are pushed and immediately popped, so they produce nothing.

## Complexity
Every list is pushed and popped once and every number returned once: $O(L)$ in total for a text of length L, $O(d)$ stack memory for depth d.

## Pitfalls
- `[[],[[]]]` holds no numbers: `hasNext` must skip empty lists, not just check the stack.
- Numbers can be negative and have several digits.
- Recursion 1000 deep is risky in some languages; the explicit stack is not.
