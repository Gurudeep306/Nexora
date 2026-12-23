## Intuition
Running a BFS from every cell to find its nearest 1 costs a search per cell. Turn it around: start one BFS from **all the 1s at once**. Each cell is then reached first by whichever 1 is closest, and the BFS distance is exactly the answer for that cell.

## Approach
Set `dist = 0` for every 1 and push them all. Set `dist = -1` for every 0. Run BFS: pop a cell and give each unvisited neighbour distance + 1. Print the table.

## Why it works
Picture an imaginary super-source joined by a free edge to every 1. A normal BFS from it reaches every cell at (distance to the nearest 1) + 1. Starting with all the 1s in the queue is exactly that BFS with the free first step skipped, so the queue still holds at most two consecutive distances in order, and each cell's first visit is via its nearest 1.

## Complexity
$O(RC)$, one pass for the whole grid, instead of $O((RC)^2)$ for a search per cell.

## Pitfalls
- BFS from each 0 cell separately: correct but far too slow on a 300 × 300 grid.
- BFS from each 1 and taking minimums: also too slow when there are many 1s.
- Pushing the 1s one at a time with separate searches defeats the purpose: they must all start in the same queue.
