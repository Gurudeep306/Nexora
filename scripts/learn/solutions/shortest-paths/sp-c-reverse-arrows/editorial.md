## Intuition
Turning an arrow around and then walking along it is the same as walking against it. So give every arrow two directions: along it costs 0, against it costs 1 (the turn). The fewest turns is now a shortest path with costs 0 and 1: exactly what 0-1 BFS solves.

## Approach
For each arrow u → v, add a road u → v of cost 0 and a road v → u of cost 1. Run 0-1 BFS from node 1. Print `d[n]`, or -1 if n is unreachable even this way.

## Why it works
Any path in the new graph uses some roads of cost 1; turning exactly those arrows makes the path valid in the original graph, and the number of turns is its cost. Conversely, a set of turns that connects 1 to n gives a path whose cost is at most the number of turns. So the minimum cost is the minimum number of turns. A single path never needs to use the same arrow twice, so we never count a turn twice.

## Complexity
$O(n + m)$.

## Pitfalls
- Running plain BFS and counting "wrong-way" steps afterwards: BFS minimises steps, not turns.
- Dijkstra works too, but 0-1 BFS saves the log factor.
- Unreachable n (they are in different pieces even ignoring directions) must print -1.
