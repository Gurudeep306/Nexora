## Intuition
"First position with a value ≥ x" splits the sorted list into a left part (values < x) and a right part (values ≥ x). Binary search finds the border by halving the range where it can be.

## Approach
`lo = 0`, `hi = n` (n means "past the end"). While lo < hi: `mid = (lo + hi) / 2`; if `a[mid] < x`, the border is right of mid: `lo = mid + 1`; else it is at mid or left: `hi = mid`. Answer lo.

Example: `1 2 2 4 7 9`, x = 3 → 3 (the value 4).

## Why it works
Invariant: everything before lo is < x and everything from hi on is ≥ x. The range shrinks every step, and when lo = hi it is the border.

## Complexity
O(log n) per query.

## Pitfalls
- `hi = n − 1` cannot answer "every value is smaller".
- `hi = mid − 1` or `lo = mid` can skip the border or loop forever. Keep the half-open form above.
- Libraries have it: `lower_bound` (C++), `bisect_left` (Python). Know how to write it anyway.
