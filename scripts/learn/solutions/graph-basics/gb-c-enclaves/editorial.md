## Intuition
It is "Capture the surrounded" again with different words. A land cell lets you walk off the map exactly when its island touches the border. So flood from every border land cell, mark what you reach, and count the land cells left unmarked.

## Approach
1. Count all land cells.
2. Push every border cell that is land, and flood through land, counting the cells you mark.
3. Print `total land − marked`.

## Why it works
From a land cell you can walk off the map exactly when some cell of its island is on the border, and the border floods mark exactly the islands with such a cell. The unmarked land is exactly the land in islands that never touch the border, from which no walk leads off the map.

## Complexity
$O(RC)$.

## Pitfalls
- Counting islands instead of cells: the answer is a number of cells.
- Starting the flood only from the four corners: every border cell must be a source.
- A 1 × 1 map with land is on the border, so the answer is 0.
