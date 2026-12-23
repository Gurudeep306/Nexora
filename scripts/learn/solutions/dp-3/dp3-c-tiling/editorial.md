## Intuition
Fill the board one cell at a time, column by column, top to bottom. When you stand at a cell, the dominoes placed so far can only stick out into the **next** n cells of this walk (the rest of this column and the start of the next). So a mask of n bits says everything about the past: bit r is 1 when the next unvisited cell in row r is already covered. This is "broken profile" DP.

## Approach
`ways[profile]` counts the ways to have filled every cell before the current one with this profile.
- Start with `ways[0] = 1`.
- At cell (r, c), with `bit = 1 << r`, move each count to a new table:
  - bit set: the cell is already covered by a domino from the left; clear the bit.
  - bit clear, lay it flat: the domino covers (r, c + 1), so the bit becomes 1.
  - bit clear, stand it up: needs r + 1 < n and bit r + 1 clear; set bit r + 1 (the cell below is now covered).
- After the last cell the answer is `ways[0]`: nothing may stick out of the board.

## Why it works
Every tiling places, at its first uncovered cell in walk order, exactly one domino whose other half is to the right or below, and the profile records exactly which of the next n cells are taken. Different choices give different tilings, so each tiling is counted once. A flat domino in the last column leaves a bit set at the end, so it is never counted.

## Complexity
$O(n \cdot m \cdot 2^n)$ time and $O(2^n)$ memory: 8 · 200 · 256 ≈ 4 · 10⁵ updates.

## Pitfalls
- Clear the next table at every cell, not once per column.
- A standing domino needs both its row r + 1 to exist and its bit to be free.
- The answer reads profile 0 at the end, not the sum of all profiles.
