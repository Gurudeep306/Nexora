## Intuition
Kings are identical, so choose their squares like a combination: in increasing cell order. Before placing a king, check that none of the eight neighbours already holds one. A `taken` grid makes that check O(1).

## Approach
Number cells 0 … n² − 1 row by row. `go(idx, left)`: if `left == 0`, count 1. Otherwise for every cell i ≥ idx while at least `left` cells remain: if no neighbour of i has a king, place one, recurse with `(i + 1, left − 1)`, remove it.

## Why it works
Choosing cells in increasing order lists each set of k cells once. A king is placed only on a square with no king around it, and the relation is symmetric, so every counted set has no touching pair; every valid set is reached because its subsets in cell order are valid too.

## Complexity
Bounded by the number of non-touching partial placements; well under $10^6$ for n ≤ 6, k ≤ 9. $O(n^2)$ space.

## Pitfalls
- The "cells remain" bound (`n² − i ≥ left`) prunes large dead branches when k is large.
- k = 0 has one way: the empty board.
