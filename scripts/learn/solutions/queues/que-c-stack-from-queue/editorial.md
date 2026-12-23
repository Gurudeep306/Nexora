## Intuition
A queue gives out its oldest value, but a stack must give out its newest. Fix that at push time: after adding x at the back, move every older value from the front to the back. Now x is at the front, and the rest keep their newest-first order.

## Approach
One queue. `push x`: enqueue x, then repeat `size − 1` times: dequeue the front and enqueue it again. `pop` and `top` use the front; `size` is the queue's size.

## Why it works
Before a push, the queue holds the stack newest-first. After enqueuing x and rotating the `size − 1` older values behind it, x is first and the older values follow in the same order: the queue again holds the stack newest-first.

## Complexity
`push` is $O(n)$ for a stack of n values; `pop`, `top` and `size` are $O(1)$. Here the stack stays below 2000, so at most about 4·10⁸ rotations in theory and far fewer in the tests.

## Pitfalls
- Rotate `size − 1` times, not `size`: rotating all values puts x back at the end.
- Making `pop` the expensive one instead (rotate to reach the last value) also works; choose one and keep the other cheap.
