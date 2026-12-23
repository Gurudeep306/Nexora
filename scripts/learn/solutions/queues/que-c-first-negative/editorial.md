## Intuition
Only the negative numbers matter. Keep their indices in a queue as the window slides: new negatives join at the back, and negatives that slide out of the window leave from the front. The front is the first negative of the window.

## Approach
For each index i: if a[i] < 0, enqueue i. If the front index is ≤ i − k, dequeue it (at most one index leaves per step). Once i ≥ k − 1, print a[front], or 0 if the queue is empty.

## Why it works
The queue holds, in order, exactly the indices of negative numbers inside the current window. Indices enter in increasing order, so the oldest, which is the leftmost negative, is at the front and is the first to leave.

## Complexity
$O(n)$ time; $O(k)$ memory.

## Pitfalls
- Print 0 for a window with no negative number.
- Only one index can leave per step, because the window moves by one; an `if` is enough, a `while` is also fine.
