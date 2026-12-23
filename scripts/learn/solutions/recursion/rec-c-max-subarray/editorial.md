## Intuition
Cut the array in the middle. The best run lies entirely in the left half, entirely in the right half, or it crosses the middle. The first two are the same problem, half the size. A crossing run is some suffix of the left half joined to some prefix of the right half, and the best of those is the best suffix sum plus the best prefix sum, found with two scans.

## Approach
`best(lo, hi)` on [lo, hi]: if lo = hi return a[lo]. Otherwise mid = (lo + hi) / 2; scan left from mid keeping the largest suffix sum L, scan right from mid + 1 keeping the largest prefix sum R; return max(best(lo, mid), best(mid + 1, hi), L + R).

## Why it works
The three cases cover every run, and each case is answered exactly: by trust for the halves, by the two scans for the crossing runs (both parts must be non-empty, which the scans ensure by starting at mid and mid + 1).

## Complexity
T(n) = 2T(n/2) + O(n), so $O(n \log n)$, the same shape as merge sort. Kadane’s scan does it in $O(n)$; this problem practises the divide-and-conquer way of thinking.

## Pitfalls
- All numbers may be negative: the answer is the largest single element, not 0.
- Sums reach 10¹⁴: use 64-bit integers.
