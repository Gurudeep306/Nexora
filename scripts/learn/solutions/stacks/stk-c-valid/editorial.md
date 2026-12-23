## Intuition
The bracket that must close next is always the most recent one still open. "Most recent first" is exactly what a stack gives you.

## Approach
Push every opening bracket. On a closing bracket, the stack must be non-empty and its top must be the matching opener; pop it. At the end the stack must be empty.

## Why it works
The stack always holds the open brackets in the order they were opened, so its top is the innermost open one. A closer is legal only if it closes that innermost bracket. Two failures are possible: a closer with nothing open (empty stack, or the wrong kind on top), or openers left over at the end.

## Complexity
$O(n)$ time, $O(n)$ memory in the worst case (all openers).

## Pitfalls
- Counting each bracket kind separately: `([)]` has balanced counts but is not balanced.
- Forgetting the final empty check: `((` passes every closer test.
- Popping an empty stack on a leading `)`.
