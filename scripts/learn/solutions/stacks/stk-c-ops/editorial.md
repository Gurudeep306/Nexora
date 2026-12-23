## Intuition
A stack is a pile of plates: you only ever touch the top one. Push puts a plate on top, pop takes the top plate off. A dynamic array does exactly this if you only add and remove at its end.

## Approach
Keep a growable array. `push x` appends. `pop` and `top` look at the last cell, after checking the array is not empty. `size` is the array's length.

## Why it works
The last cell of the array is always the most recently pushed value that has not been popped yet, which is exactly the meaning of "top". Appending and removing at the end never moves any other value.

## Complexity
Every operation is $O(1)$ (amortised for the growing array). Memory is $O(q)$ in the worst case.

## Pitfalls
- Popping an empty stack: check the size first and print `EMPTY`.
- Reading values into a 32-bit int is fine here (|x| ≤ 10⁹), but use buffered output: there can be 2·10⁵ lines.
