## Intuition
Look at the piece cut at the right end of the rod. If it has length p, you earn its price plus the best you can do with the remaining length − p. The remaining part can be cut any way again: an unbounded knapsack where piece lengths are weights and prices are worths.

## Approach
`best[0] = 0`. For length = 1 … n: `best[length] = max over p = 1 … length of price[p] + best[length − p]`. Print `best[n]`.

Prices 1 5 8 9 for lengths 1 … 4: best = 0 1 5 8 10 (two pieces of length 2).

## Why it works
Every way to cut has a last piece; the rest is a cutting of a shorter rod and must itself earn the most, or it could be swapped for a better one. Covering every possible last length makes the maximum exact.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- Selling the rod whole is the case p = length; don't forget it.
- Earnings reach $3 \cdot 10^9$: use 64-bit integers.
