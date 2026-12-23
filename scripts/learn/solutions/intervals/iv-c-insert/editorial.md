## Intuition
The list is already sorted and clean, so sorting again wastes time. Walk it once: everything before the new interval stays, everything that overlaps it melts into it, and everything after stays.

## Approach
Read [a, b]. Copy intervals while their end is < a: they finish before the new one starts. Then, while an interval starts at ≤ b, it overlaps: set a = min(a, s) and b = max(b, e) and skip it. Output [a, b], then copy the rest.

For [1, 2], [3, 5], [6, 7], [8, 10], [12, 16] and [4, 8]: [1, 2] is copied; [3, 5], [6, 7] and [8, 10] are swallowed, giving [3, 10]; [12, 16] is copied.

## Why it works
Because the list is sorted and apart, the intervals with end < a form a prefix, and those with start > b form a suffix. Every interval between them overlaps [a, b] or one that was already swallowed, since each starts at ≤ the current b. Their union with [a, b] is one interval, [min start, max end]. The output is sorted and apart because the copied parts were.

## Complexity
O(n) time, one pass, O(n) for the output.

## Pitfalls
- Both ends are included: an interval with end = a overlaps, so copy only while end < a.
- Grow b while swallowing: [4, 8] then [8, 10] makes b = 10, so [10, 11] would also overlap.
- Do not forget the case where the new interval goes at the very end.
