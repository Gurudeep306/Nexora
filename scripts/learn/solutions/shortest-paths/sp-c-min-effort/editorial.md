## Intuition
A route's effort is its **largest** step, not the sum. Dijkstra doesn't really need sums. It needs two things: extending a route never makes it cheaper, and a better start never leads to a worse finish. `max(effort, step)` has both. So run Dijkstra with max in place of +.

## Approach
`e[cell]` = least effort found so far, 0 at the start. Pop the cell with the least effort. For each neighbour, the candidate is `max(e[cell], |h[cell] − h[next]|)`; keep it if smaller. Print the effort of the bottom-right cell.

## Why it works
When a cell is popped, any other route to it must leave the popped set through a cell whose effort is already at least as large, and taking more steps can only keep or raise the maximum. So the popped value is final, exactly as in the usual proof with sums.

## Complexity
$O(rc \log(rc))$. Binary search on the answer with a BFS, or adding cells in order of steps with a union-find, also work.

## Pitfalls
- Summing differences: that answers a different question.
- BFS by steps: the fewest steps is not the gentlest route.
- A 1 × 1 grid has effort 0.
