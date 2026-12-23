## Intuition
The last block ends at the end of the array and is 1 to k long. If it has length L, it adds L times its own maximum, and the elements before it form a smaller instance of the same problem.

## Approach
`best[0] = 0`. For j = 1 … n, grow the last block backwards: for L = 1 … min(k, j), keep the running maximum `mx` of `a[j − L .. j − 1]`, and take
`best[j] = max(best[j], best[j − L] + mx · L)`.
Print `best[n]`.

1 15 7 9 2 5 10 with k = 3: [1 15 7] [9] [2 5 10] gives 45 + 9 + 30 = 84.

## Why it works
Every valid cutting has a last block of some length L ≤ k, and its value is fixed once L is chosen; the rest is a cutting of the first j − L elements, which should be the best one. Trying every L covers every cutting.

## Complexity
$O(n \cdot k)$ time, $O(n)$ memory.

## Pitfalls
- Keep the block's maximum as you extend it; recomputing it costs another factor k.
- Sums reach $2 \cdot 10^{13}$: use 64-bit numbers.
