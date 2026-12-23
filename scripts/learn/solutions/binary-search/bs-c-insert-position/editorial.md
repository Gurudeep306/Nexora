## Intuition
The insert position of x is the number of values smaller than x, which is the first index whose value is ≥ x: the lower bound. If x is present, that is also its index.

## Approach
Search the half-open range [lo, hi) with lo = 0 and hi = n (n means "after everything"). While lo < hi: mid = (lo + hi) / 2; if a[mid] < x, lo = mid + 1, else hi = mid. Print lo.

For 1 3 5 6: x = 5 gives 2, x = 2 gives 1, x = 7 gives 4, x = 0 gives 0.

## Why it works
Invariant: every index before lo holds a value < x, and every index from hi on holds a value ≥ x. a[mid] < x extends the first part to mid; otherwise mid joins the second part. When lo = hi the two parts meet, and lo is the first index with a value ≥ x.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Start hi at n, not n − 1: the answer can be n.
- hi = mid, not mid − 1: mid itself may be the answer.
- Library versions: lower_bound in C++, bisect_left in Python.
