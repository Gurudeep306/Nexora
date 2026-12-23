## Intuition
Every row holds exactly one queen, so place them row by row. Before placing a queen at (r, c), check three things in O(1): column c is free, the "/" diagonal r + c is free and the "\" diagonal r − c is free.

## Approach
Keep three bit masks: used columns, and the two diagonal directions shifted to line up with the current row. In row r, the free columns are `full & ~(cols | d1 | d2)`. Take them one at a time (lowest bit first), recurse into row r + 1 with the masks updated (`d1` shifts left, `d2` shifts right), and count the boards that reach row n.

## Why it works
A board is valid exactly when no two queens share a row, column or diagonal. Rows are distinct by construction and the masks refuse every square attacked by an earlier queen, so every counted board is valid, and every valid board is reached because all its prefixes are valid too. Shifting the diagonal masks by one per row moves each attacked square to the column it attacks in the next row.

## Complexity
Far below $n^n$: about $10^5$ to $10^6$ nodes for n = 12. $O(n)$ stack.

## Pitfalls
- Mask the left shift with `full`, or bits leak past column n − 1.
- n = 2 and n = 3 have no solution; n = 1 has one.
