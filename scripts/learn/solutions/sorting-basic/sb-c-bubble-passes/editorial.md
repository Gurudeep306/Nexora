## Intuition
Watch one value during bubble sort. While some bigger value stands in front of it, the biggest such value bubbles past it in the next pass, so it moves exactly one cell left per pass. It never moves left otherwise. So the number of passes that do real work is the largest distance any value has to travel left.

## Approach
Find each value's final position with a stable sort (sort indices by (value, index)). For position p in sorted order holding original index i, the value must travel i − p cells left. Let d be the largest i − p. Then:

- if n = 1, no pass runs: 0;
- otherwise d passes sort the array and one more pass finds no swap, but the loop never runs more than n − 1 passes: min(d + 1, n − 1).

For 2 3 4 5 1: the 1 travels 4 cells, so min(5, 4) = 4. For 5 1 2 3 4: each small value travels 1, so 2.

## Why it works
A stable final order is the one bubble sort produces, because it never swaps equal values. A value with a bigger value in front moves left exactly one cell per pass, and a value with i − p > 0 always has a bigger value in front (more values belong before it than are before it). So after d passes every value is home, and pass d (counted from 1) still swapped while pass d + 1 is the first quiet one.

## Complexity
O(n log n) for the sort.

## Pitfalls
- Ties: sort by (value, index), or equal values look like they must cross.
- Count the final quiet pass, but never more than n − 1 passes.
