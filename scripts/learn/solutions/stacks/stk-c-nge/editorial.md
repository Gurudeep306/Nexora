## Intuition
Keep a stack of indices still **waiting** for a bigger value. Their values only go down from bottom to top: if a waiting value had a bigger one after it, that bigger one would already have answered it. So a new value answers waiting cells from the top until it meets one at least as big.

## Approach
For each `i`: while the stack is not empty and `a[top] < a[i]`, pop `top` and set `res[top] = a[i]`. Then push `i`. Whatever is left at the end has no greater element: −1.

## Why it works
When `j` is popped by `i`, every index between them was smaller than `a[j]` (otherwise it would have popped `j` earlier), so `a[i]` is the first value to the right that is greater. Each index is pushed once and popped at most once.

## Complexity
$O(n)$ time: at most $n$ pushes and $n$ pops in total, even though one step may pop many. $O(n)$ memory.

## Pitfalls
- Popping on `<=` instead of `<`: equal values are not "greater".
- Storing values instead of indices: you then cannot write the answer to the right cell.
- Starting `res` at 0 instead of −1.
