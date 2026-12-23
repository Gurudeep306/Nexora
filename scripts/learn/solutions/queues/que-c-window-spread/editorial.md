## Intuition
This is two sliding-window problems at once: the maximum of each window and the minimum of each window. Each has its own monotonic deque; run them side by side.

## Approach
Keep `mx`, a deque of indices with decreasing values, and `mn`, one with increasing values. For each index i, update both exactly as in sliding window maximum (for `mn`, pop while the back's value ≥ a[i]). When the window is full, add `a[mx.front] − a[mn.front]` to a 64-bit total.

## Why it works
The decreasing deque's front is the window maximum (see sliding window maximum). The increasing deque is the same argument with the order flipped, so its front is the window minimum. Each window's spread is their difference.

## Complexity
$O(n)$ time (every index enters and leaves each deque at most once), $O(k)$ memory.

## Pitfalls
- The total can reach about 4·10¹⁴: use 64-bit integers.
- Expire the fronts of both deques, not only one.
