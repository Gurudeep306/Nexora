## Intuition
In a sorted list all copies of x sit together, and the first of them is where lower_bound(x) lands. So one lower bound answers "is x here?": look at the value it points to.

## Approach
For each query compute L = the first index with a[L] ≥ x (lo = 0, hi = n; while lo < hi: if a[mid] < x then lo = mid + 1 else hi = mid). Print YES if L < n and a[L] = x, otherwise NO.

For 1 3 3 5 8 and x = 4, L = 3 and a[3] = 5 ≠ 4, so NO. For x = 3, L = 1 and a[1] = 3, so YES.

## Why it works
Every value before L is < x and every value from L on is ≥ x. If x is in the list, its first copy is the first value ≥ x, which is a[L]. If a[L] is not x (or L = n), no value equals x.

## Complexity
O(log n) per query, O(1) extra memory.

## Pitfalls
- Check L < n before reading a[L]: when x is bigger than everything, L = n.
- The exact-match search from the previous problem also works with repeats; it may stop at any copy, which is fine for YES/NO.
