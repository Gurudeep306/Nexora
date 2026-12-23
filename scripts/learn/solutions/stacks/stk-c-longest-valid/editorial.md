## Intuition
Push indices, not characters. Then the cell just below the top of the stack is the last position where a balanced stretch could not reach past, so `i − stack.top` is the length of the balanced run ending at `i`.

## Approach
Start the stack with `−1` (a "wall" before the string). For each `i`: on `(` push `i`. On `)` pop; if the stack is now empty, this `)` is unmatched and becomes the new wall (push `i`); otherwise record `i − top`.

## Why it works
The stack bottom is always a wall: the index of the last unmatched `)` (or −1). Above it sit the indices of `(` still open. After popping the partner of `s[i]`, the top is either the nearest still-open `(` or the wall, and everything strictly between it and `i` is balanced. Nothing longer can end at `i`, because the stretch would have to include that open `(` or that unmatched `)`.

## Complexity
$O(n)$ time, $O(n)$ memory.

## Pitfalls
- Forgetting the initial `−1`: `()` would then pop to an empty stack and miss length 2.
- Measuring from the matched `(` instead of from the new top: `()()` would give 2, not 4.
- Two left-to-right and right-to-left counter passes also work in $O(1)$ memory; it is a good follow-up.
