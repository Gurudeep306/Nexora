## Intuition
BFS only works when every edge has the same length. But a road of length 3 is exactly the same as three roads of length 1 joined by two new, empty towns in the middle. Cut every long road into unit pieces and the weighted problem becomes an unweighted one.

## Approach
Keep towns 1 … n and create new towns numbered after n. For a road u–v of length w, add w − 1 new towns and chain them: u – x₁ – … – v, each link of length 1. With w ≤ 3 there are at most 2m new towns. Run BFS from town 1 on this bigger graph and print the distances of the original towns only.

## Why it works
Any route in the original graph becomes a route in the new graph with the same length, and back: a route in the new graph that enters a chain must walk all of it (the middle towns have no other roads), so it corresponds to using the whole road. Distances therefore match, and BFS finds them exactly.

## Complexity
$O(n + m \cdot W)$ with W = 3, so $O(n + m)$.

## Pitfalls
- Using the trick when weights are large: a road of length 10⁹ would need a billion towns. That is what Dijkstra is for.
- Printing the distances of the new towns too.
- Running plain BFS without cutting roads: it counts roads, not length.
