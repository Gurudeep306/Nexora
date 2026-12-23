## Intuition
Just play it out. Push the numbers in order, and whenever the top of the stack is the next number that must come off, pop it right away. Waiting can never help: that number has to leave before anything pushed later.

## Approach
Walk `pushed`. After each push, pop while the top equals `popped[j]`, moving `j` forward. At the end the order is possible exactly when `j == n`.

## Why it works
If the top equals the next wanted value, popping now is forced: pushing anything on top of it would bury it, and it must come out before that new value. If the top is not the wanted value, the only legal move is to push more. So the greedy simulation makes the only possible choices, and it gets stuck exactly when no order of moves works.

## Complexity
$O(n)$: every number is pushed once and popped at most once. $O(n)$ memory.

## Pitfalls
- Trying every interleaving: exponential, and not needed because each choice is forced.
- Checking only `st.empty()` at the end instead of `j == n` (they agree here, but `j` says what you mean).
