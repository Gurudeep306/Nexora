## Intuition
Let `side[r][c]` be the side of the largest all-1 square whose **bottom-right corner** is (r, c). If the cell is 1, the square can grow only as far as its three neighbours allow: the one above, the one on the left and the one up-left. So `side[r][c] = 1 + min(above, left, up-left)`; a 0 cell gives 0.

## Approach
Keep one row with a sentinel column 0. Scan cells; before overwriting `row[c]` save it (it is "above") and keep the previous saved value as "up-left". Track the largest side. Print it.

## Why it works
A k × k square ending at (r, c) contains (k − 1)-squares ending at the three neighbours, so side ≤ 1 + min of them. Conversely, if the three neighbours each end a (k − 1)-square, those three squares plus the cell itself cover the whole k × k square. So the formula is exact.

## Complexity
$O(r \cdot c)$ time, $O(c)$ memory.

## Pitfalls
- The diagonal neighbour is the old value of `row[c − 1]`, which has already been overwritten in this row: save it before the update.
- Print the side, not the area.
