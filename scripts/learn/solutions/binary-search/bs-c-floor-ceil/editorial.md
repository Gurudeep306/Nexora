## Intuition
The ceiling is the first value ≥ x, which is a[lower_bound(x)]. The floor is the last value ≤ x, which sits just before the first value > x: a[upper_bound(x) − 1].

## Approach
For each query: R = upper_bound(x); the floor is a[R − 1] if R > 0, else none. L = lower_bound(x); the ceiling is a[L] if L < n, else none.

For 1 2 8 10 10 12 19 and x = 5: R = 2 gives floor 2, L = 2 gives ceiling 8. For x = 10 both are 10.

## Why it works
Values before upper_bound(x) are exactly those ≤ x, so the last of them is the largest value ≤ x. Values from lower_bound(x) on are exactly those ≥ x, so the first is the smallest value ≥ x.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Using lower_bound for the floor is wrong when x is present: it would point at x and a[L − 1] would be smaller than x.
- Both ends can be missing: x below everything has no floor, x above everything has no ceiling.
