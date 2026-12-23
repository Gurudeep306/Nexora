## Intuition
Listing every subarray is O(n²). But with positive values, once a[l..r] has sum ≤ S, every shorter window ending at r has a smaller sum, so all windows starting from l to r are valid at once.

## Approach
l = 0, s = 0, count = 0. For each r: s += a[r]; while s > S: s −= a[l], l += 1; count += r − l + 1.

For 3 1 2 4 1 1 with S = 5: the additions are 1, 2, 2, 1, 2, 2, so 10 subarrays.

## Why it works
After the loop, l is the smallest start with sum(a[l..r]) ≤ S. Starts before l give bigger sums (that is why l moved past them); starts from l to r give sums no bigger than sum(a[l..r]). So exactly r − l + 1 valid subarrays end at r, and every subarray is counted once, at its right end.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- The count reaches about 2·10¹⁰: 64-bit.
- If a[r] alone is larger than S, l passes r and the window adds 0: r − l + 1 = 0 is still right.
