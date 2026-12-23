## Intuition
Place queens row by row: each row needs exactly one. In a row, try every column that is not attacked; place a queen there and go to the next row; undo and try the next column. Three bitmasks record attacked columns and the two diagonal directions, so a free column is found with bit tricks.

## Approach
`go(cols, d1, d2)`: if all n columns are used, count 1. Otherwise `free = ~(cols | d1 | d2)` limited to n bits. For each set bit b of free: recurse with `cols | b`, `(d1 | b) << 1`, `(d2 | b) >> 1`.

## Why it works
Shifting the diagonal masks by one each row moves every attack one column along its diagonal, so `free` is exactly the safe columns. Every layout is built once, in row order.

## Complexity
Exponential, but pruning keeps it small: n = 11 has 2,680 layouts and well under a million calls.

## Pitfalls
- Mask the left-shifted diagonal to n bits, or bits leak past the board.
- `free & −free` gives the lowest set bit; clear it with `free ^= bit`.
