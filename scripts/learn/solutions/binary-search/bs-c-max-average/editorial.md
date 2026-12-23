## Intuition
Asking for the best average directly is hard. Asking "is there a subarray of length ≥ k with average ≥ m?" is easy: subtract m from every value, and the question becomes "is some such subarray's sum ≥ 0?". A bigger m makes this harder, so bisect m.

## Approach
lo = min(a), hi = max(a). Repeat 60 times: mid = (lo + hi) / 2 and run check(mid); if it succeeds lo = mid, else hi = mid. Print lo with 6 decimals.

check(m): keep the prefix sum P(i) of (aⱼ − m) and the smallest prefix seen so far among P(0) … P(i − k). If P(i) − that minimum ≥ 0 for some i ≥ k, a subarray ending at i with length ≥ k has average ≥ m.

For 1 12 −5 −6 50 3 and k = 4 the answer is 12.75, the average of 12 −5 −6 50.

## Why it works
A subarray (j, i] has sum P(i) − P(j); taking the smallest P(j) with j ≤ i − k gives its largest sum among those of length ≥ k. The best average lies in [min a, max a], and check is monotone in m, so bisection converges to it; 60 halvings of a range of at most 2·10⁴ go far below 10⁻⁶.

## Complexity
O(60 · n), O(n) memory.

## Pitfalls
- Update the running minimum with P(i − k) before testing P(i), so the subarray has at least k elements.
- Use doubles for the shifted prefix sums.
