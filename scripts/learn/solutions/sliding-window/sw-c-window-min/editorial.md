## Intuition
The window maximum's deque, mirrored. A value with a smaller (or equal) value after it can never be a window minimum again, so drop it. The deque's values then increase from front to back, and the front is the minimum.

## Approach
For each r: pop from the back while a[back] ≥ a[r]; push r; pop the front if it equals r − k; once r ≥ k − 1, print a[front].

For 4 2 12 3 8 1 7 with k = 3: the minima are 2, 2, 3, 1, 1.

## Why it works
Invariant: the deque holds, in order, the indices in the window that have no smaller-or-equal value after them in the window; their values increase. The smallest value of the window has nothing smaller after it, so it is in the deque, and it is the front. Each index is pushed once and popped at most once.

## Complexity
O(n) time, O(k) memory.

## Pitfalls
- Store indices, so the front can be dropped when it leaves the window.
- In JavaScript, use a head index instead of shift(), which is O(n).
