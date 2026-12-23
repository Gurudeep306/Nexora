## Intuition
A stack reverses whatever goes through it. Send the first k values through a stack and back into the queue, and they come out reversed, but now behind the other n − k values. Rotate those n − k values to the back once more and the order is right.

## Approach
1. Dequeue k values, pushing each onto a stack.
2. Pop the stack, enqueuing each value: the k values are now at the back, reversed.
3. Dequeue the first n − k values and enqueue them again, so they move behind the reversed block.
Print the queue.

## Why it works
After step 2 the queue is `rest, reversed-first-k`. Step 3 moves `rest` (exactly n − k values) to the back, keeping its order, giving `reversed-first-k, rest`.

## Complexity
Each value moves a constant number of times: $O(n)$ time, $O(k)$ extra memory for the stack.

## Pitfalls
- Forgetting step 3 leaves the reversed block at the back.
- With k = n step 3 moves nothing; the whole queue is simply reversed.
