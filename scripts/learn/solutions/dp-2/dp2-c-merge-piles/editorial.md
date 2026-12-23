## Intuition
The very last merge joins a left part (piles i…k, already one pile) with a right part (piles k+1…j). It costs the total of all piles i…j, whatever k is. Before that, each side was built on its own, as cheaply as possible.

## Approach
Prefix sums give `sum(i, j)` in O(1). `C[i][i] = 0`, and for longer ranges
`C[i][j] = min over k of C[i][k] + C[k + 1][j]` plus `sum(i, j)`.
Fill by length; print `C[0][n − 1]`.

4 1 3 2: build 1 3 2 for 4 + 6 = 10, then join with 4 for 10 more: 20.

## Why it works
In any merge order the final merge splits the row into two blocks that were merged separately, since only neighbours merge. Their costs add, and the final merge always costs the whole sum. So the best order is the best split with the best orders inside.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory.

## Pitfalls
- Greedy "merge the two smallest neighbours" is not optimal in general.
- Totals reach about $10^{11}$: use 64-bit numbers.
- Merging **any** two piles (not just neighbours) is a different problem, solved by a heap (Huffman).
