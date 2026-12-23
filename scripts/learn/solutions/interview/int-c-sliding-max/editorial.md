## Intuition
When a bigger value enters the window, every smaller value before it can **never** be a window's maximum again: it leaves sooner and is smaller. So keep only the values that could still win, in a deque with falling values; the front is the current maximum.

## Approach
For each i: pop from the back while the back's value is ≤ a[i], then push i. If the front index has left the window (`≤ i − k`), pop it from the front. Once `i ≥ k − 1`, print `a[front]`.

Example (k = 3): `1 3 -1 -3 5 3 6 7` → `3 3 5 5 6 7`.

## Why it works
The deque holds, in order, the indices in the window that have no larger-or-equal value after them; their values fall from front to back. The window's maximum has nothing larger after it inside the window, so it is in the deque, and it is the front because the values fall. Removing dominated values never loses a future maximum, by the argument above.

## Complexity
Each index enters and leaves the deque once: O(n) time, O(k) memory. A heap gives O(n log n); say why the deque is better.

## Pitfalls
- Storing values instead of indices: you can no longer tell when the front leaves the window.
- Checking the front's age before pushing is fine, but it must be checked every step.
