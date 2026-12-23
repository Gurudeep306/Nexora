## Intuition
An average is a sum divided by k, and k is the same for every window. So "average ≥ t" is "sum ≥ k · t": compare whole numbers and slide the sum as usual.

## Approach
need = k · t. Build the first window's sum, count it if sum ≥ need, then slide: s += a[r] − a[r − k] and count each window that reaches need.

For 2 2 2 2 5 5 5 8 with k = 3, t = 4 (need 12): the window sums are 6, 6, 9, 12, 15, 18, so 3 windows qualify.

## Why it works
For a positive k, s / k ≥ t holds exactly when s ≥ k · t, so no window is miscounted, and no floating-point rounding is involved. The slide visits every window once.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- Dividing inside the loop invites rounding errors with floats, and integer division rounds down (7 / 2 = 3 < 3.5).
- k · t reaches 2·10⁹ and sums reach 2·10⁹: use 64-bit integers.
