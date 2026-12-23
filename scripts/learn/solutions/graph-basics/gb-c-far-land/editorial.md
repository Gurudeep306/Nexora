## Intuition
"Distance from a water cell to its nearest land" is the multi-source BFS from all land cells at once. The question then asks for the largest of those distances: the cell the BFS reaches **last**.

## Approach
If the grid is all land or all water, print -1. Otherwise push every land cell at distance 0 and BFS. The distance of the last cell popped (equivalently, the maximum distance) is the answer.

## Why it works
Multi-source BFS gives every water cell its distance to the nearest land (see "Distance to the nearest 1"). BFS pops cells in order of distance, so the last one popped has the largest distance. With no land there is no nearest land, and with no water there is no water cell to measure: both cases print -1.

## Complexity
$O(RC)$.

## Pitfalls
- Taking the maximum of a BFS from each water cell: $O((RC)^2)$.
- Forgetting the two special cases: with no land the BFS never starts, and with no water the maximum would be 0, not -1.
- Diagonal moves do not count; distances are in up, down, left, right steps.
