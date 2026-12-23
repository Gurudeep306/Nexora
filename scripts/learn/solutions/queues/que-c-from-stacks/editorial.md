## Intuition
A stack reverses order. Reverse twice and you get the original order back. So pour values from an "in" stack into an "out" stack: the oldest value ends up on top of "out", ready to leave first.

## Approach
Keep two stacks, `in` and `out`.
- `enqueue x`: push x onto `in`.
- `dequeue` / `front`: if `out` is empty, pop everything from `in` and push it onto `out`. Then the front is the top of `out`.
- `size` is the sum of both sizes.

## Why it works
`out` holds older values than `in`, with the oldest on top. We only pour when `out` is empty, so the order is never mixed: everything in `out` leaves before anything in `in`. Pouring reverses `in`, which puts its oldest value on top.

## Complexity
Each value is pushed onto `in` once, poured once and popped from `out` once: $O(1)$ amortised per operation, $O(q)$ in total. Memory $O(q)$.

## Pitfalls
- Pour only when `out` is empty. Pouring while `out` still holds values puts newer values above older ones.
- A single operation can cost $O(n)$ (a big pour). The guarantee is for the whole sequence.
