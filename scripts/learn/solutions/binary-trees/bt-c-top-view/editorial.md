## Intuition
Looking down, a column shows its highest node. Level order meets nodes from the top down, and within a level from left to right, so the **first** node BFS meets in each column is exactly the one you see — ties included, since the statement breaks them by level order.

## Approach
1. BFS from the root with `(node, column)`: the root is column 0, a left child `c − 1`, a right child `c + 1`.
2. The first time a column appears, record that node's value.
3. Print the recorded values from the smallest column to the largest.

The tree is at most 1000 levels deep, so columns lie in −999 … 999: an array with an offset of 1000 replaces a map.

## Why it works
BFS order sorts nodes by level, then left to right, which is exactly "highest first, ties by level order". The first node per column is therefore the visible one.

## Complexity
O(n) time, O(n) memory.

## Pitfalls
- A DFS that records the first node per column is wrong: it can reach a deep node of a column before a shallow one. Use BFS, or a DFS that stores depths and keeps the smallest.
- Columns are negative: offset them, or use an ordered map.
