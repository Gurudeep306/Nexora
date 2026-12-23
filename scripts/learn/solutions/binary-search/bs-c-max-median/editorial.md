## Intuition
Raising a value below the median is wasted, so only the upper half matters: after sorting, positions n/2 … n − 1. To make the median at least m, every one of them below m must be raised to m. That cost only grows with m, so binary search the largest m we can afford.

## Approach
Sort a. Search m in [a[n/2], a[n/2] + k] with the last-true template. check(m): cost = Σ (m − a[i]) over i ≥ n/2 with a[i] < m (stop at the first a[i] ≥ m, since the half is sorted); succeed when cost ≤ k.

For 1 3 5 and k = 2: m = 5 costs 2 (raise 3 to 5); m = 6 costs 3 + 1 = 4. The answer is 5.

## Why it works
The median after the moves is at least m exactly when at least (n + 1)/2 values are ≥ m. The cheapest way is to raise the largest (n + 1)/2 values, which are the upper half; each needs max(0, m − a[i]). The cost is non-decreasing in m, so the template finds the largest affordable m. a[n/2] itself costs 0, and a[n/2] + k is surely at or beyond the answer.

## Complexity
O(n log n) to sort, then O(n log k) for the checks. O(n) memory.

## Pitfalls
- The answer reaches 2·10⁹ and the cost 2·10¹⁴: use 64-bit integers.
- Do not touch the lower half: raising it never moves the median up.
