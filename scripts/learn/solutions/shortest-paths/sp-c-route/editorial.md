## Intuition
To build the route step by step from town 1, you need to know, at every town, which next steps still lead to n as fast as possible. Distances **to** n answer exactly that: a road u–v of length w keeps you on a shortest route if and only if `w + dist(v, n) = dist(u, n)`. Among the good next steps, the smallest town number gives the dictionary-smallest route.

## Approach
Run Dijkstra from n (roads are two-way, so this gives the distance from every town to n). If town 1 is unreachable, print -1. Otherwise start at 1; at each town u, move to the smallest v with `dn[v] + w = dn[u]`. Stop at n. Print `dn[1]`, the number of towns, and the route.

## Why it works
Every step keeps "distance walked + distance left" equal to `dn[1]`, so the route is shortest. Comparing two shortest routes in dictionary order is decided at the first town where they differ, and at that point we picked the smallest town that can still finish optimally. Since w ≥ 1, `dn` strictly drops each step, so the walk ends at n.

## Complexity
$O((n + m) \log m)$ for Dijkstra plus $O(n + m)$ for the walk.

## Pitfalls
- Running Dijkstra from 1 and following parents backwards: that gives some shortest route, not the smallest one.
- Greedy "smallest neighbour" without the distance test can wander off a shortest route.
- Printing only the route and forgetting the distance and count lines.
