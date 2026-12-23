## Intuition
Every value is at least 1, so multiplying in another value never makes the product smaller. That is the same monotone rule as a sum of positives: count windows ending at each r, r − l + 1 at a time.

## Approach
If k ≤ 1, no product (at least 1) is below k: print 0. Otherwise prod = 1, l = 0. For each r: prod *= a[r]; while prod ≥ k: prod /= a[l], l += 1; count += r − l + 1.

For 10 5 2 6 with k = 100: the additions are 1, 2, 2, 3, so 8 subarrays.

## Why it works
After the loop, a[l..r] is the longest window ending at r with product < k; every shorter one ending at r has a product no larger (all factors ≥ 1). The division is exact because prod is a product of the window's values. Since prod < k ≤ 10⁶ before each multiplication, it stays below 10⁹.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- k = 0 or 1: the loop would divide forever past r; handle it first.
- Products of the whole array overflow quickly; the window keeps prod below k · 1000.
