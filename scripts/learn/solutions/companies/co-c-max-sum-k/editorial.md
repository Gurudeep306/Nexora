## Intuition
Neighbouring windows of k values share k − 1 of them. Sliding one place right adds the new value and drops the oldest, so each window's sum costs O(1) instead of O(k).

## Approach
`cur` = sum of the first k. `best = cur`. For i = k..n−1: `cur += a[i] − a[i−k]`; `best = max(best, cur)`.

Example: `2 1 5 1 3 2`, k = 3 → sums 8, 7, 9, 6 → 9.

## Why it works
After the update, `cur` is exactly the sum of a[i−k+1..i], so every window is checked once.

## Complexity
O(n) time, O(n) memory for the array (O(k) is possible with a queue).

## Pitfalls
- Starting best at 0 is wrong when every value is negative: start from the first window.
- Sums reach 2·10¹⁴: use 64-bit.
