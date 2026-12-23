## Intuition
All values are positive, so making a window longer can only grow its product. That makes a sliding window work: for each right end, keep the smallest left where the product is below k. Every start from left to right then works.

## Approach
`prod = 1`, `left = 0`. For each right: `prod *= a[right]`; while `left ≤ right` and `prod ≥ k`: `prod /= a[left]`, left++. Add `right − left + 1`.

Example: `10 5 2 6`, k = 100 → windows ending at each index give 1, 2, 2, 3 → 8.

## Why it works
For a fixed right end, the valid starts form a block ending at right (shorter windows have smaller products). The loop finds the first valid start, so `right − left + 1` counts exactly the valid subarrays ending at right.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- k = 1 (or anything ≤ the smallest value): the window empties; the `left ≤ right` guard stops the loop and adds 0.
- Division is exact here because prod is a product of the window's values; keep it in 64-bit (it stays below k · 1000).
