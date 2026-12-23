## Intuition
A rotated sorted list is two sorted pieces. Cut it at any middle index and **one of the two halves is fully sorted** (it does not contain the rotation point). For the sorted half, a single comparison tells whether x can be in it; if not, x can only be in the other half. Either way half the range goes.

## Approach
lo = 0, hi = n − 1. While lo ≤ hi, mid = (lo + hi) / 2:
- If a[mid] = x, answer mid.
- If a[lo] ≤ a[mid] (left half sorted): if a[lo] ≤ x < a[mid], search left (hi = mid − 1), else right (lo = mid + 1).
- Otherwise the right half is sorted: if a[mid] < x ≤ a[hi], search right, else left.
Not found: −1.

Example: `4 5 6 7 0 1 2`, x = 0: mid = 3 (7); left half 4..7 is sorted and 0 is not in it, so go right; then mid = 5 (1), the left half [0, 1] is sorted and holds 0; mid = 4 finds it.

## Why it works
Values are distinct, so a[lo] ≤ a[mid] holds exactly when lo..mid contains no drop, meaning that half is sorted and its values are precisely those between a[lo] and a[mid]. The range test is then exact, and x (if present) stays inside [lo, hi] after every step.

## Complexity
O(log n) per query, O(1) memory.

## Pitfalls
- Use `≤` in a[lo] ≤ a[mid]: when lo = mid the one-element left half is sorted.
- Unrotated input (rotation 0) and n = 1 are hidden tests.
