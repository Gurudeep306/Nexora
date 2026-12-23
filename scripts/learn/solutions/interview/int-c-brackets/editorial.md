## Intuition
The bracket that must close next is always the **most recently opened** one still open: last in, first out. That is a stack.

## Approach
Scan the line. Push every opening bracket. For a closing bracket, the stack must be non-empty and its top must be the matching opener; pop it. At the end the stack must be empty.

Example: `{[()()]}` pushes `{ [ (`, pops on `)`, pushes and pops `( )`, then closes `]` and `}`: `YES`. In `([)]`, the `)` meets `[` on top: `NO`.

## Why it works
Balanced text is either empty, a balanced text wrapped in a matching pair, or two balanced texts side by side. The stack holds exactly the openers whose partners have not appeared, innermost on top, so a closer is legal only if it matches the top. Any failure (wrong kind, nothing open, or leftovers) breaks that structure.

## Complexity
O(n) time, O(n) memory in the worst case (all openers).

## Pitfalls
- A closer with an empty stack (`)(`) is `NO`, not a crash.
- Unclosed openers at the end (`((`) are `NO`.
