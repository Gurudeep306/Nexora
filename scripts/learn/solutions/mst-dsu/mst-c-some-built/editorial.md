## Intuition
Roads that already exist are free and kept, so start from them: they glue some towns into groups at no cost. What is left is Kruskal on the groups: buy the cheapest road that joins two different groups, again and again.

## Approach
Union-find. First, union the ends of every existing road (b = 1). Then sort the other roads by cost and run Kruskal on them, adding the cost of each road that joins two groups. At the end print the total if a single group is left, else -1.

## Why it works
Contract every group formed by free roads into one node. A cheapest way to connect the contracted graph is a minimum spanning tree of it, and Kruskal on the union-find that already holds the free unions is exactly Kruskal on the contracted graph.

## Complexity
$O(m \log m)$ time, $O(n + m)$ memory.

## Pitfalls
- Adding the cost of existing roads: they cost nothing.
- Existing roads may contain loops; they are kept anyway and change nothing.
- Check connectivity by counting groups, not by counting bought roads.
