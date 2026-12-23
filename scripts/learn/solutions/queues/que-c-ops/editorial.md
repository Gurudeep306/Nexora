## Intuition
A queue is a line at a ticket counter: people join at the back and are served from the front. The first to join is the first to leave (FIFO). An array with two indices, `head` for the front and `tail` for the next free cell, does exactly this.

## Approach
Keep an array large enough for every enqueue (at most q), with `head = tail = 0`. `enqueue x` writes `a[tail++] = x`. `dequeue` prints `a[head++]` when `head < tail`, else `EMPTY`. `front` prints `a[head]`. `size` is `tail − head`.

## Why it works
Cells `head … tail−1` hold exactly the values that were enqueued and not yet dequeued, in the order they arrived. Enqueue only grows the right end, dequeue only shrinks the left end, so the oldest value is always at `head`.

## Complexity
Every operation is $O(1)$. Memory is $O(q)$.

## Pitfalls
- Removing from the front of a plain list (`list.pop(0)` in Python, `shift()` in JavaScript) moves every other value: $O(n)$ per call. Use an index or a real deque.
- Check for an empty queue before `dequeue` and `front`.
