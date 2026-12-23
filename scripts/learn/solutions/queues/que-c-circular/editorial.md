## Intuition
An array queue with `head` and `tail` indices keeps moving right and wastes the cells it has left behind. A circular queue wraps around: after the last cell comes cell 0 again. Then a fixed array of k cells is enough for k values forever.

## Approach
Keep `head` (index of the front) and `size`. The back is at `(head + size − 1) mod k`, and the next free cell at `(head + size) mod k`.
- `enqueue x`: if `size == k` print `FULL`, else write x at `(head + size) mod k` and grow `size`.
- `dequeue`: print `a[head]`, then `head = (head + 1) mod k` and shrink `size`.
- `front` / `rear` read `a[head]` and `a[(head + size − 1) mod k]`.

## Why it works
The values are always the `size` cells starting at `head` and walking forward with wrap-around, oldest first. Keeping `size` (instead of only `head` and `tail`) tells a full queue from an empty one, which both have `head == tail`.

## Complexity
$O(1)$ per operation and $O(k)$ memory.

## Pitfalls
- With only `head` and `tail`, full and empty look the same. Keep a count, or leave one cell unused.
- `(head − 1) mod k` is negative in C, C++, Java and JavaScript when head is 0. Add k before taking the remainder.
