## Intuition
A circular queue already lets the front move forward with wrap-around. A deque also lets the front move backward: step `head` one cell back (wrapping from 0 to k − 1) and write there. The back works as before.

## Approach
Keep `head` and `size` on an array of k cells.
- `pushFront x`: `head = (head − 1 + k) mod k`, write x there, `size++`.
- `pushBack x`: write x at `(head + size) mod k`, `size++`.
- `popFront`: read `a[head]`, `head = (head + 1) mod k`, `size−−`.
- `popBack`: read `a[(head + size − 1) mod k]`, `size−−`.
Pushes print `FULL` when `size == k`; pops and reads print `EMPTY` when `size == 0`.

## Why it works
The values always sit in the `size` cells from `head` going forward around the circle. Each operation changes only one end of that run and keeps the rest in place, so both ends are found in $O(1)$.

## Complexity
$O(1)$ per operation and $O(k)$ memory.

## Pitfalls
- `head − 1` must wrap to k − 1, not become −1: add k before the remainder.
- With k = 1 the front and the back are the same cell. The formulas above handle it.
