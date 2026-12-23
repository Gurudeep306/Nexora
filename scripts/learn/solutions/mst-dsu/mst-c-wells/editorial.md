## Intuition
"Dig a well or connect a pipe" looks like two different kinds of choice. Make it one: invent a node 0, the ground water, and join it to house i with an edge of cost c_i. Digging a well at i is just using edge 0–i. Now every house needs to be connected to node 0, and the cheapest way is a minimum spanning tree on n + 1 nodes.

## Approach
Build the edge list: (0, i, c_i) for every house, plus every pipe. Run Kruskal on nodes 0 … n and print the total.

## Why it works
Any valid plan gives every house a route to some well, so the chosen pipes and the "well edges" connect all houses to node 0: a spanning connected graph of cost equal to the plan's cost, which contains a spanning tree of no greater cost. Conversely, any spanning tree on 0 … n is a valid plan (houses joined to 0 have wells). So the cheapest plan costs exactly the minimum spanning tree.

## Complexity
$O((n + m) \log (n + m))$ time, $O(n + m)$ memory.

## Pitfalls
- Forcing at least one well separately: the virtual node does it automatically.
- The union-find must have room for node 0.
