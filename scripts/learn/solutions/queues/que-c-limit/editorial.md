## Intuition
If a window's spread is too big, any window containing it is too big too. So use a sliding window that grows on the right and shrinks on the left only when needed. To know its maximum and minimum at every moment, keep two monotonic deques.

## Approach
Move `hi` over the array. Add a[hi] to a decreasing deque (for the max) and an increasing deque (for the min). While `max − min > limit`, move `lo` right by one, and drop each deque's front if its index is now < lo. Record `hi − lo + 1`.

## Why it works
For each `hi`, `lo` ends at the smallest start whose window is valid: windows starting earlier contain a bad window, and `lo` only moves right, because a bad window stays bad when it grows. The deque fronts are the max and min of `a[lo..hi]`, as in sliding window maximum.

## Complexity
`lo` and `hi` each move n times and each index enters and leaves each deque once: $O(n)$ time, $O(n)$ memory.

## Pitfalls
- A max-heap and min-heap with lazy deletion work in $O(n \log n)$; a sorted multiset too. The deques are simpler and linear.
- Shrink with `while`, not `if`: one step of `lo` may not be enough.
