## Intuition
Picture the water rising. At level t, every cell with height ≤ t is open. Open cells in order of height, joining each to its open neighbours. The moment the top-left and bottom-right corners land in the same group, the current level is the answer.

## Approach
Sort the n² cells by height. Open them one by one; for each, union it with every open neighbour (up, down, left, right). After opening a cell of height h, if both corners are open and `find(start) = find(end)`, print h.

## Why it works
After opening all cells of height ≤ h, the groups are exactly the swimmable regions at level h. The answer is the smallest level at which the corners share a region. Levels only change the picture when a new cell opens, so the first cell whose opening connects the corners gives the smallest such level. (This is the minimax path idea from Kruskal, on a grid.)

## Complexity
$O(n^2 \log n)$ time for the sort, $O(n^2)$ memory.

## Pitfalls
- n = 1: start and end are the same cell; the answer is its height.
- Checking only when a corner opens: the corners can be joined by any later cell.
