## Intuition
Splitting the array in half wastes space: one stack can be full while the other half is empty. Let the stacks grow toward each other from the two ends instead. They only run out of room when they meet.

## Approach
Keep `t1` (top of stack 1, starts at −1) and `t2` (top of stack 2, starts at n). Push to stack 1 writes at `++t1`; push to stack 2 writes at `--t2`. The array is full when `t1 + 1 == t2`. Stack 1 is empty when `t1 == -1`; stack 2 when `t2 == n`.

## Why it works
Cells `0..t1` belong to stack 1 and `t2..n-1` to stack 2; the cells between are free. Every push takes one free cell next to its own stack, so a push fails only when no free cell is left at all.

## Complexity
$O(1)$ per operation, $O(n)$ memory, and no cell is ever wasted.

## Pitfalls
- The full check is shared: test `t1 + 1 == t2` before either push.
- Off-by-one on the empty checks: stack 2 is empty at `t2 == n`, not `n - 1`.
- Print `NONE` when nothing was printed.
