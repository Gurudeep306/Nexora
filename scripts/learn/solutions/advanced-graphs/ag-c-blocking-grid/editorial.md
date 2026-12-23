## Intuition
The fewest guards that separate the thief from the exit is a minimum cut on squares. Split each open square into in and out joined by an arc of capacity 1; moves between squares get infinite capacity, and S and E cannot be guarded, so their inner arcs are infinite.

## Approach
If S and E are side by side, print −1. Otherwise build: in(v) → out(v) with capacity 1 for open squares and infinite for S and E; out(v) → in(w) with infinite capacity for each move between non-wall neighbours. Print the max flow from out(S) to in(E).

## Why it works
Every finite cut consists of in → out arcs of open squares, and putting guards there blocks every walk; every set of guards that blocks every walk is such a cut. So the max flow, which equals the min cut, is the fewest guards. It is at most 4, the squares around S.

## Complexity
At most 1800 nodes and about 9000 arcs, with flow ≤ 4: a handful of BFS rounds.

## Pitfalls
- If walls already separate them, the answer is 0.
- Guarding must happen on squares, not between them: without splitting you would cut moves instead.
