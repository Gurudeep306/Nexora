## Intuition
From the left you see exactly one node per level, the leftmost one, because it hides the others on its level. Level order hands you each level left to right, so the answer is one element of each level list.

## Approach
Run the level-by-level BFS and, for each level, output the value of its leftmost node. Print them all on one line.

## Why it works
The level lists are exact and ordered left to right (see the level-order lesson), so their leftmost entries are the visible nodes, top to bottom.

## Complexity
O(n) time, O(width) memory. A DFS that visits the left child first and records the first node met at each new depth also works in O(n).

## Pitfalls
- Walking only down the left edge: a node on the right side can be visible where the left side is shorter (for example `1 2 3 4`, whose left view is `1 2 4`).
- One line of output, not one value per line.
