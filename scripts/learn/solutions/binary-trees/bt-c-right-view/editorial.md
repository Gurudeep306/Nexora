## Intuition
From the right you see exactly one node per level, the rightmost one, because it hides the others on its level. Level order hands you each level left to right, so the answer is one element of each level list.

## Approach
Run the level-by-level BFS and, for each level, output the value of its rightmost node. Print them all on one line.

## Why it works
The level lists are exact and ordered left to right (see the level-order lesson), so their rightmost entries are the visible nodes, top to bottom.

## Complexity
O(n) time, O(width) memory. A DFS that visits the right child first and records the first node met at each new depth also works in O(n).

## Pitfalls
- Walking only down the right edge: a node on the left side can be visible where the right side is shorter (for example `1 2 3 4`, whose right view is `1 3 4`).
- One line of output, not one value per line.
