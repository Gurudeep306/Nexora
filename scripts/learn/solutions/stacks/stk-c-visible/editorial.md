## Intuition
Go from right to left with a stack of the people a newcomer could possibly see, shortest on top. The newcomer sees every shorter person on top of the stack, one after another, and then the first taller one, who blocks the rest.

## Approach
For `i` from `n − 1` down to 0: count and pop every height smaller than `a[i]`; if the stack is still not empty, add 1 for the taller person on top. Record the count and push `a[i]`.

## Why it works
A popped person is shorter than `a[i]`, and `a[i]` stands in front of them for everyone further left, so nobody to the left can see them: popping loses nothing. Each popped person was visible to `i`, because everyone between them had already been popped as shorter than them. The first taller person is visible too, and blocks everyone behind them.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Forgetting the +1 for the first taller person.
- Counting everyone shorter, not only those on the stack: a short person hidden behind a taller one is not visible.
