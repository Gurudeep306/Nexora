## Intuition
A path into cell (i, j) arrives from above or from the left. So paths(i, j) = paths(i − 1, j) + paths(i, j − 1), a wall has 0 paths, and the start has 1. The plain recursion explores every path (up to C(198, 99) of them); there are only r · c different cells, so remember each answer.

## Approach
Recursive `paths(i, j)` with a memo grid: 0 outside the grid or on a wall, 1 at (0, 0), else the stored value or the sum of the two smaller calls mod 10⁹ + 7.

## Why it works
Every path is counted once, by its last move. The memo makes each cell computed once.

## Complexity
Time and space $O(r \cdot c)$; the recursion is at most r + c deep.

## Pitfalls
- Mark “not computed” with −1, since 0 is a real answer next to walls.
