## Intuition
A min-heap is an array plus two repair walks. `push` appends and sifts up; `pop` moves the last entry to the root and sifts down; `top` reads a[0]; `size` is the array length. Everything else is input handling.

## Approach
Keep an array `h` and its size.
- `push x`: put x at h[size], sift it up while its parent is larger.
- `pop`: if empty print EMPTY; else print h[0], move h[size − 1] to h[0], shrink, sift down (smaller child).
- `top`: print h[0] or EMPTY.
- `size`: print the size.

## Why it works
Each operation keeps the heap rule, as shown in the lesson: sift-up repairs the only broken pair after an append, sift-down the only broken spot after the root is replaced. So h[0] is always the minimum of the stored values.

## Complexity
O(log n) for push and pop, O(1) for top and size. O(q) memory.

## Pitfalls
- Check for an empty heap before `pop` and `top`.
- In the library-free C and JavaScript versions, remember to remove the last entry before sifting.
- Parse the operation word, not just the number of tokens: `pop`, `top` and `size` have no argument.
