## Intuition
Two things spread through the building: the fires and you. The fires do not care about you, so work them out first. A multi-source BFS from every F gives `fire[cell]`, the minute fire arrives there (infinity if it never does). Then run your own BFS from A, and allow a step into a cell only if you get there **strictly before** the fire: `me + 1 < fire[next]`. The first border cell you stand on is where you leave; leaving takes one more minute.

## Approach
1. Multi-source BFS from all F through non-wall cells: `fire[]`.
2. BFS from A with `me[A] = 0`. Pop u. If u is on the border, print `me[u] + 1`. Otherwise push each open neighbour v not yet visited with `me[u] + 1 < fire[v]`.
3. If the queue empties, print -1.

## Why it works
Fire's arrival time at each cell does not depend on your moves, so it can be precomputed exactly with one BFS. Your BFS is an ordinary shortest-path BFS on a graph where cell v is "open at time t" only when t < `fire[v]`. Arriving earlier is never worse: if you can stand in v at minute t, you could also be there at any earlier minute you reach it, and the fire deadline is the same. So the first arrival BFS finds is the best one, and the first border cell popped gives the fewest minutes to escape.

## Complexity
$O(RC)$: two BFS passes.

## Pitfalls
- Simulating minute by minute with copies of the grid: correct but $O((RC)^2)$ in the worst case.
- Using `≤` instead of `<`: entering a cell at the same minute the fire arrives is not allowed.
- Forgetting the extra minute to step off the map, or checking the border only for neighbours instead of the cell you stand on (A on the border escapes in 1).
- Running the fire BFS from each F separately: that is the slow pattern multi-source BFS exists to avoid.
