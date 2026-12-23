## Intuition
If you take a set of courses, the best order is by last day (earliest deadline first). So walk courses in that order and keep adding them. When the newest one makes you late, drop the longest course taken so far: you keep the same count, but end as early as possible, which leaves the most room for later courses.

## Approach
Sort by last day L. Keep `t` (days used) and a max-heap of chosen durations. For each course (d, L): `t += d`, push d. If `t > L`, pop the largest duration and subtract it from t. The answer is the heap size.

## Why it works
Invariant: after the first i courses, the heap is a largest feasible set among them, and among those of that size its total time is smallest. Adding a course that fits keeps it true. If it does not fit, any feasible set of the first i + 1 courses has at most the old size; dropping the longest course gives that size with the smallest total. The dropped course is at least as long as the new one, so the remaining courses all finish no later than before and still meet their deadlines.

## Complexity
$O(n \log n)$ time, $O(n)$ space.

## Pitfalls
- Total time can reach 2·10¹⁴: use 64-bit.
- Pop after pushing the new course, so a course longer than its own deadline removes itself.
- Ties in L may be in any order.
