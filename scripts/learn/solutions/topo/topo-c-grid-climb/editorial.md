## Intuition
Draw an arrow from each cell to every neighbour with a larger number. Arrows always go uphill, so they never form a cycle: this is a DAG, and we want its longest path. Sorting the cells by value gives a topological order for free.

## Approach
Sort the cells from the largest number to the smallest. Keep `best[cell]` = the most cells on a climb starting there, initially 1. For each cell in that order, look at its four neighbours; for every neighbour with a strictly larger number, `best[cell] = max(best[cell], best[neighbour] + 1)`. The answer is the largest `best`.

## Why it works
A climb from a cell goes next to a larger neighbour, and every larger cell was handled earlier in the sorted order, so its `best` is final. Equal neighbours are never joined (the climb must be strictly increasing), so ties in the sort don't matter. The longest climb from a cell is one step plus the longest climb from the best larger neighbour, which is exactly the update.

## Complexity
$O(rc \log(rc))$ for the sort and $O(rc)$ for the DP. A memoised DFS gives the same result in $O(rc)$, but on a 400 × 400 snake it can recurse 160,000 deep.

## Pitfalls
- Recursing without memo: exponential.
- Recursing with memo on a long snake-shaped climb: a stack overflow in most languages.
- Joining equal neighbours: that creates cycles and wrong answers.
