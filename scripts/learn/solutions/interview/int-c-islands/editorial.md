## Intuition
An island is a group of connected land cells: a **connected component** of a graph whose nodes are land cells and whose edges join neighbours. Counting islands = counting components. No distances are needed, so either DFS or BFS works.

## Approach
Scan every cell. When you meet land that has not been visited, that is a new island: add 1 and flood it (visit every land cell reachable from it, marking each). Use an explicit stack or queue, not recursion: a 500 × 500 island would need 250,000 nested calls.

## Why it works
Flooding from a cell marks exactly its component. Each component is first touched by the scan at one cell (its first land cell in reading order), which adds exactly 1; every later cell of it is already marked.

## Complexity
Every cell is pushed at most once and checks 4 neighbours: O(R·C) time and memory.

## Pitfalls
- Mark a cell visited when you **push** it, not when you pop it, or a cell can be pushed many times.
- Diagonal cells are not neighbours here.
- Recursive DFS overflows the stack on large islands in C++, Java and especially Python.
