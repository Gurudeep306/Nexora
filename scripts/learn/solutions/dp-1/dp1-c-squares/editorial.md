## Intuition
This is the fewest-coins problem where the coins are the squares 1, 4, 9, …. The last square used is some k² ≤ i, and the rest, i − k², should use the fewest squares too.

## Approach
`best[0] = 0`. For i = 1 … n: `best[i] = 1 + min over k with k² ≤ i of best[i − k²]`. Print `best[n]`.

n = 12: best[12] = 1 + min(best[11], best[8], best[3]) = 1 + 2 = 3 (4 + 4 + 4).

## Why it works
Any sum of squares for i has a last square; removing it gives a sum for a smaller number, which must itself be optimal or the whole could be improved. All smaller numbers are filled first, so the minimum is exact. Since 1 is a square, every number is reachable.

## Complexity
$O(n \sqrt n)$ time, $O(n)$ memory.

## Pitfalls
- Greedy (largest square first) fails: 12 = 9 + 1 + 1 + 1 uses 4.
- By Lagrange's theorem the answer is never above 4, a good sanity check.
