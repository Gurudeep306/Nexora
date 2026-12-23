## Intuition
The water above bar i is min(highest bar on its left, highest bar on its right) − h[i], counting bar i itself on both sides. The trapping walk already settles one bar per step: it just needs to write each bar's water down instead of only adding it up.

## Approach
i = 0, j = n − 1, lmax = rmax = 0, out = all zeros. While i < j:
- h[i] < h[j]: lmax = max(lmax, h[i]); out[i] = lmax − h[i]; i += 1.
- otherwise: rmax = max(rmax, h[j]); out[j] = rmax − h[j]; j −= 1.
The bar where they meet is the tallest, so its water is 0. Print out.

For 3 0 2 0 4: out is 0 3 1 3 0.

## Why it works
When h[i] < h[j], the right side of bar i has a bar at least h[j] > h[i] tall, and lmax ≤ h[j] (lmax only grew while the left side was shorter). So min(left max, right max) is lmax, and bar i's water is lmax − h[i]. The other case is symmetric.

## Complexity
O(n) time and O(1) extra memory besides the output (the prefix-max method needs two more arrays).

## Pitfalls
- Update lmax before subtracting, so a new tallest bar gets 0, not a negative number.
- The meeting bar is never written: leave it at 0.
