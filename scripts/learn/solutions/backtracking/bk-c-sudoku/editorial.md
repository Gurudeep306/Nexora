## Intuition
Fill one empty cell at a time with a digit that is not yet in its row, column or box, and undo when a cell runs out of digits. Two things make it fast: keep the used digits of each row, column and box as bit masks (an O(1) check), and always fill the empty cell with the **fewest** options first.

## Approach
1. Read the grid; set `row[r]`, `col[c]`, `box[b]` masks for the given digits and list the empty cells.
2. `solve()`: among the empty cells pick the one whose free mask `~(row | col | box)` has the fewest bits. If some cell has 0, return false. If none are empty, return true.
3. For each digit in that cell's free mask: place it (set the three bits), and return true if `solve()` does; else clear the bits.

## Why it works
Every placement keeps all rules true, so a full grid is a solution. Each step tries **every** legal digit for the chosen cell, so the search misses nothing: the cell must hold one of them in any solution. Choosing the most constrained cell does not change correctness, only the size of the tree; a cell with zero options is a dead end found immediately.

## Complexity
Exponential in the worst case, but for valid 9 × 9 puzzles the fewest-options rule keeps the tree tiny (usually under a few thousand nodes). Scanning 81 cells per step is cheap.

## Pitfalls
- Box index: `(r / 3) * 3 + c / 3`.
- Restore all three masks when undoing a digit.
