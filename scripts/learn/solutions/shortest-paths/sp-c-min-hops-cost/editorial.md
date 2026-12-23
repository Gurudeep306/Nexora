## Intuition
"Fewest rides" comes first, so BFS layers decide everything: a town at layer k can only be reached cheaply-and-shortest from towns at layer k − 1. Within those layers we just keep the cheapest fare, like a small DP that runs along with the BFS.

## Approach
Run BFS from town 1, storing `hop[v]` (fewest rides) and `cost[v]` (the cheapest fare among routes with `hop[v]` rides). When you look at a ride u–v of fare w:
- if v is new, set `hop[v] = hop[u] + 1` and queue it;
- if `hop[v] == hop[u] + 1`, try `cost[v] = min(cost[v], cost[u] + w)`.

Print `hop[n] cost[n]`, or -1.

## Why it works
A route with the fewest rides to v must end with a ride from some u with `hop[u] = hop[v] − 1`, and its first part must itself be a fewest-rides route to u. BFS takes every town of layer k − 1 out of the queue before any town of layer k, so when v's cost is used later, every candidate u has already offered its value. So `cost[v]` is the minimum over exactly the right routes.

## Complexity
$O(n + m)$.

## Pitfalls
- Running Dijkstra on the fares: it minimises money first, not rides.
- Updating cost only when v is first discovered: a later neighbour in the same layer may be cheaper.
- Fares add up beyond 32 bits only at about 2000 rides of 10⁶; still, use 64-bit sums.
