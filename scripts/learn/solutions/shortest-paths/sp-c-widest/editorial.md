## Intuition
A route allows the smallest limit on it, and we want the route whose smallest limit is **largest**. This is Dijkstra turned upside down: keep, for each town, the heaviest truck that can reach it so far, always expand the town with the **largest** value (a max-heap), and combine with min instead of +.

## Approach
`b[1] = ∞`, others -1 (unreachable). Pop the town with the largest `b`. For each bridge u–v with limit w, the candidate is `min(b[u], w)`; if it beats `b[v]`, update and push. Print `b[n]`, or -1.

## Why it works
Extending a route can only keep or lower its bottleneck, and a larger start gives a larger-or-equal result. Mirror the Dijkstra proof: the town popped with the largest value can't be improved later, because any other route goes through a town with a value no larger. (Another classic answer: the path between 1 and n in a maximum spanning tree.)

## Complexity
$O((n + m) \log m)$.

## Pitfalls
- A min-heap by habit: this needs the largest first.
- Starting `b[1]` at 0: then every min is 0.
- Summing limits: the truck's weight is limited by its weakest bridge, not the total.
