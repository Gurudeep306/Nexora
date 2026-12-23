## Intuition
Water behaves like flow in a network: each pipe has a limit, and what enters a station must leave it. Keep finding a route from the reservoir to the city that still has room, push as much as it allows, and let later routes undo earlier choices through reverse arcs. When no route with room is left, the flow is maximum.

## Approach
Dinic's algorithm. Repeat: a BFS from station 1 over arcs with room gives each station a level; if station n has none, stop. Otherwise DFS from 1 using only arcs that go one level up, pushing flow and skipping arcs that are full (an iterator per station makes each arc tried once per phase). Each push lowers an arc's room and raises its reverse arc's room by the same amount.

## Why it works
Max-flow min-cut theorem: when no route with room exists, the stations reachable from 1 form a cut whose pipes are all full and whose backward pipes are all empty, so the flow equals that cut's capacity, and no flow can exceed any cut. Reverse arcs let the algorithm redirect water it sent badly before.

## Complexity
$O(V^2 E)$ in the worst case, far faster in practice: well under a second for 300 stations and 3000 pipes.

## Pitfalls
- The answer can exceed 2³¹: use 64-bit integers.
- Pipes in both directions between two stations are separate arcs, each with its own reverse.
- Greedy routes without reverse arcs can get stuck below the maximum.
