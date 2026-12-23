## Intuition
Looking up, a column shows its lowest node. BFS meets nodes from the top down and, within a level, left to right. So the **last** node BFS meets in each column is the lowest one, and among equally low nodes the later one in level order, exactly as the statement asks.

## Approach
1. BFS from the root with `(node, column)`: root 0, left child `c − 1`, right child `c + 1`.
2. For every node met, overwrite `seen[column] = value`.
3. Print `seen` from the smallest column to the largest.

Columns lie in −999 … 999 (depth ≤ 1000), so use an array with an offset of 1000.

## Why it works
The final write to a column comes from the node that is last in BFS order: the deepest, and among the deepest, the later in level order.

## Complexity
O(n) time, O(n) memory.

## Pitfalls
- DFS overwriting without depths: a shallow node visited later would overwrite a deeper one.
- The tie rule: in `1 2 3 4 5 6 7`, nodes 5 and 6 are both in column 0 on the lowest level; level order meets 6 later, so the view shows 6.
