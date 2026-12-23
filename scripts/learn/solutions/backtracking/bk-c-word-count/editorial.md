## Intuition
The word search, but instead of stopping at the first spelling, count all of them. Each time the path reaches the last letter, add 1 and keep exploring the other branches.

## Approach
`dfs(r, c, k)`: return 0 if (r, c) is outside, used or holds the wrong letter. If k is the last index, return 1. Otherwise mark the cell, sum `dfs` over the four neighbours with k + 1, unmark, and return the sum. Add `dfs(r, c, 0)` over all cells.

## Why it works
A spelling is a simple path whose k-th cell holds the word's k-th letter. The search extends the path one neighbour at a time and refuses a cell that is off the grid, already on the path, or holds the wrong letter, so it builds exactly the valid paths. Marking a cell when entering and unmarking it when leaving keeps "already on the path" true for the current path only.

Two paths with different cell lists are different leaves of the search, so each is counted once.

## Complexity
$O(R \cdot C \cdot 3^{L-1})$: with a 5 × 5 grid of one letter and L = 9 that is a few hundred thousand steps.

## Pitfalls
- A one-letter word is counted once per matching cell.
- Do not return early when a spelling is found: other branches may hold more.
