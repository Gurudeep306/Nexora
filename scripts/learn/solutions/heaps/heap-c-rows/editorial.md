## Intuition
Row r of the tree holds 2ʳ entries, and the rows sit one after another in the array. So the array splits into consecutive slices of length 1, 2, 4, 8, …; only the last slice can be cut short.

## Approach
1. Start at index 0 with width 1.
2. Print a[start … start + width − 1] (stopping at n), then move start forward by width and double width.
3. Repeat until start reaches n.

For `2 5 3 9 6 8 4 7 10`: `2`, then `5 3`, then `9 6 8 4`, then `7 10`.

## Why it works
Row r starts at 2ʳ − 1 (the rows above hold 1 + 2 + … + 2ʳ⁻¹ = 2ʳ − 1 entries) and has 2ʳ slots, so the slices are exactly the rows. The tree is complete, so only the last row is partial.

## Complexity
O(n) time; the number of rows is ⌊log₂ n⌋ + 1.

## Pitfalls
- Do not print an empty line after the last row when n is one less than a power of two.
