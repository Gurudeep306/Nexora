## Intuition
Try every cell as the start. From a matching cell, walk to a neighbour that matches the next letter, marking the cells on the current path so none is reused. When a branch fails, unmark the cell on the way back so other paths may use it.

## Approach
`dfs(r, c, k)`: return false if (r, c) is outside, used, or `grid[r][c] != word[k]`. If k is the last index, return true. Mark (r, c), try the four neighbours with k + 1, unmark, and return whether any succeeded. Answer YES if `dfs` succeeds from any cell.

## Why it works
A spelling is a simple path whose k-th cell holds the word's k-th letter. The search extends the path one neighbour at a time and refuses a cell that is off the grid, already on the path, or holds the wrong letter, so it builds exactly the valid paths. Marking a cell when entering and unmarking it when leaving keeps "already on the path" true for the current path only.

## Complexity
$O(R \cdot C \cdot 4 \cdot 3^{L-1})$ in the worst case (each step after the first has at most 3 new directions); with L ≤ 12 and a 6 × 6 grid this is fine, and returning at the first success helps.

## Pitfalls
- Unmark on every way out, including after a failed branch.
- Quick rejects (a letter that appears more times in the word than in the grid) make the "aaa…ab" cases instant.
