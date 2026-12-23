## Intuition
With only one kind of bracket, the stack holds nothing but `(`, so you only need its size. A `)` that finds nothing open needs a new `(` inserted before it. Whatever is still open at the end needs a `)` each.

## Approach
Keep `open` (unmatched `(` so far) and `add` (insertions needed). On `(`: `open++`. On `)`: if `open > 0`, `open--`; else `add++`. Answer: `open + add`.

## Why it works
Matching each `)` with the nearest unmatched `(` is what the stack does, and the counter is that stack's height. Each unmatched `)` and each unmatched `(` needs its own partner, and one insertion can only give one bracket a partner, so the count is also a lower bound.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Returning `|count('(') − count(')')|`: for `)(` that gives 0, but the answer is 2.
- Letting `open` go negative instead of counting an insertion.
