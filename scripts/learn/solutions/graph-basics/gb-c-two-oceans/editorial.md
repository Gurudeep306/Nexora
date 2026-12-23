## Intuition
Asking "where does water from this cell end up?" for every cell means a search per cell: up to 90,000 searches. Turn it around. Water reaches the west sea from a cell exactly when you can climb **uphill or level** from the west coast to that cell. So run one search from the whole west coast at once, stepping only to neighbours at least as high, and mark everything you reach. Do the same from the east coast. The answer is the number of cells marked twice.

## Approach
1. `west`: start from every cell in the top row and left column, and flood to neighbours with height ≥ the current cell.
2. `east`: the same from the bottom row and right column.
3. Count the cells marked in both.

## Why it works
Water flows from x to y when y is next to x and `h[y] ≤ h[x]`. Reverse every such step and you get "from y you may climb to x when `h[x] ≥ h[y]`". A path of flows from a cell down to the coast is exactly a reversed path of climbs from the coast up to the cell. So the coast-started flood marks exactly the cells that drain into that sea. Starting from all coast cells at once is a multi-source search, the idea of the next lesson.

## Complexity
$O(RC)$: two floods, each marking every cell at most once.

## Pitfalls
- Flooding downhill from the coast: that walks the wrong way and marks the wrong cells.
- Using `>` instead of `≥`: water also flows between equal heights (second edge case: all cells count).
- Corner cells touch both seas: the top-right corner is on the top edge (west sea) and the right edge (east sea).
