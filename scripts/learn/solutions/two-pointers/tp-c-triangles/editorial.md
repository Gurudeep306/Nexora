## Intuition
Three sorted lengths x ≤ y ≤ z form a triangle exactly when x + y > z (the other two inequalities hold automatically). Fix the longest side z; counting pairs (x, y) before it with x + y > z is a pair count with two pointers.

## Approach
Sort. For k from n − 1 down to 2: lo = 0, hi = k − 1. While lo < hi: if a[lo] + a[hi] > a[k], then every index from lo to hi − 1 also works with hi, so add hi − lo and move hi left; otherwise move lo right.

For 2 2 3 4: k = 3 (4): 2 + 3 > 4 adds 2; then 2 + 2 = 4 fails. k = 2 (3): 2 + 2 > 3 adds 1. Total 3.

## Why it works
If a[lo] + a[hi] > a[k], every lo′ in [lo, hi) has a[lo′] ≥ a[lo], so a[lo′] + a[hi] > a[k] too: hi − lo pairs end at hi, and hi is finished. Otherwise a[lo] is too short even with the longest partner a[hi], so lo is finished. Each index triple is counted once, by its largest index k.

## Complexity
O(n²) time after an O(n log n) sort, O(1) extra memory.

## Pitfalls
- Equal sums do not count: 1 + 1 = 2 is a flat triangle with zero area.
- 3000 equal lengths give about 4.5·10⁹ triangles: 64-bit counts.
