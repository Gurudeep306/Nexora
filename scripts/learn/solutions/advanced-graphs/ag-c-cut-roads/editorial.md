## Intuition
The cheapest set of roads that separates town 1 from town n is a minimum cut, and its cost equals the maximum flow from 1 to n when each road's closing cost is its capacity.

## Approach
Add each two-way road as one arc pair with capacity c in both directions. Run Dinic from 1 to n and print the flow.

## Why it works
Max-flow min-cut theorem: any set of closed roads that separates 1 from n must cut every unit of flow, so it costs at least the flow; and when Dinic stops, the towns still reachable through roads with room form a side whose roads out are all full, with total cost exactly the flow.

## Complexity
$O(V^2 E)$ worst case, instant for 300 towns and 3000 roads.

## Pitfalls
- Up to 3000 · 10⁶: use 64-bit integers.
- Picking the cheapest road on each route separately can pay twice for routes that share a road.
