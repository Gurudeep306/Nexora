## Intuition
Run Kruskal but stop early. Every road Kruskal takes merges two groups, so after n − k merges there are exactly k groups. The next road Kruskal would take, the cheapest one still crossing between groups, is the gap of this split, and no split can do better.

## Approach
Sort the edges by weight. Go through them with a union-find: skip edges inside a group; for an edge between two groups, if there are already k groups, print its weight and stop; otherwise merge.

## Why it works
Let d be the printed weight. Take any other split into k teams. Kruskal's k groups differ from it, so some Kruskal group G is cut by the other split. G was built from edges of weight ≤ d, so one of those edges crosses between two of the other split's teams: its gap is at most d. Hence d is the best possible gap.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- Stopping at k groups but printing the last *taken* edge instead of the next *crossing* one.
- Edges inside a group must be skipped even after you have k groups: they are not between teams.
