## Intuition
A range that covers every list can be described by one chosen value per list: it runs from the smallest chosen value to the largest. Start with every list's first value. The only way to make the range narrower is to raise its bottom, so replace the smallest chosen value with the next value of its list. A heap gives the smallest chosen value; a variable tracks the largest.

## Approach
1. Push (first value, list, 0) for each list; `hi` = the largest first value.
2. Repeat: pop the minimum (v, i, j). The range [v, hi] covers all lists: keep it if it is smaller than the best (narrower, or equally wide with a smaller start).
3. If list i has no next value, stop. Otherwise push it and update hi.

For the first sample the heap walks through ranges like [0, 5], [4, 9], [5, 10], … and finds [20, 24].

## Why it works
Let [a, b] be an optimal range with chosen values. While the heap's minimum is below a, its list's next value is ≤ that list's value inside [a, b] (lists are sorted), so advancing never skips past the optimal choice. At the moment every list's front is ≥ its value in [a, b] and the minimum equals a, the current maximum is ≤ b, so the range found is at least as good. Stopping when a list runs out is safe: the bottom can no longer rise.

## Complexity
O(N log k) for N values in total; O(k) memory.

## Pitfalls
- Compare widths before starts.
- Update `hi` when pushing, never decrease it.
- Stop as soon as the popped list is exhausted, not when the heap is empty.
