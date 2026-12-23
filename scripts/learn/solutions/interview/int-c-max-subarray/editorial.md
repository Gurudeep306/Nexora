## Intuition
Trying every start and end is O(n²). Ask a smaller question at each index: what is the best run that **ends here**? It either extends the best run ending at the previous index, or starts fresh at this value, whichever is larger.

## Approach
`cur = best = a[0]`. For each next value x: `cur = max(x, cur + x)`, then `best = max(best, cur)`. Print `best`. (Kadane's algorithm.)

Example: `-2 1 -3 4 -1 2 1 -5 4`: the run `4 -1 2 1` gives 6.

## Why it works
Let E(i) be the best sum of a run ending at i. A run ending at i is either a[i] alone or a run ending at i − 1 followed by a[i]; the best of the second kind is E(i−1) + a[i]. So E(i) = max(a[i], E(i−1) + a[i]), and the answer is the largest E(i).

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Starting `best` (or `cur`) at 0 answers 0 for an all-negative array; the run must be non-empty, so start at a[0].
- Sums reach 2·10¹⁴: use 64-bit.
