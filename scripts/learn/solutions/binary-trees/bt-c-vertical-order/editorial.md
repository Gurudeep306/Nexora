## Intuition
Give every node its (column, row) by BFS, then sort. Sorting by column, then row, then value puts the nodes in exactly the printing order, so the whole problem is "label, then sort".

## Approach
1. BFS from the root, recording `(column, row, value)` for every node (root column 0, row 0; left child column − 1, right child column + 1; children one row down).
2. Sort the triples by column, then row, then value.
3. Walk the sorted list and start a new output line whenever the column changes.

On `1 2 3 4 6 5 7`: 6 and 5 share column 0 on row 2, so column 0 prints `1 5 6`.

## Why it works
The required order inside a column is by row, then by value, and columns go left to right: that is the lexicographic order of `(column, row, value)`.

## Complexity
O(n log n) for the sort, O(n) memory.

## Pitfalls
- Sorting a whole column by value: rows come first.
- Keeping BFS order for ties on the same row: the statement asks for increasing value.
