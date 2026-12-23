## Intuition
The highest score is the shortest path once every value is negated. Negative values become positive and vice versa, so Bellman-Ford is needed. A positive loop in the game becomes a negative cycle, and it makes the score unlimited only if you can reach it from room 1 **and** still get from it to room n.

## Approach
1. Negate every tunnel value and run Bellman-Ford from room 1 for n − 1 rounds.
2. Find the rooms that a negative cycle can lower: arrows that still improve, then everything reachable from them.
3. Find the rooms that can reach room n (a DFS from n on reversed arrows).
4. If some room is in both sets, print -1. Otherwise print `−d[n]`.

## Why it works
Negating turns "largest sum" into "smallest sum". A room lowered by a negative cycle is one where you can collect as much score as you like; it matters only if you can still finish at n from there. If no such room exists, every cycle you could use on the way to n is non-negative after negation, so Bellman-Ford's `d[n]` is exact.

## Complexity
$O(n \cdot m)$.

## Pitfalls
- Printing -1 for any positive cycle, even one you can't get out of to reach n.
- Forgetting to negate the answer back.
- Treating "cycle reachable from 1" alone as enough.
