## Intuition
What u can reach is: each node v it points to, plus everything v can reach. If we handle nodes so that every v is finished before u, one pass is enough. That is **reverse topological order**. Store each reach set as a bitset so that a union is a quick OR of machine words.

## Approach
Get a topological order with Kahn's algorithm. Walk it backwards. For node u, set `reach[u]` to the OR, over its arrows `u → v`, of `reach[v]` with bit v switched on. Then print the number of set bits of each `reach[u]`.

## Why it works
In reverse topological order every node u comes after all nodes it points to, so their reach sets are complete when u is processed. A node w is reachable from u exactly when it is a direct neighbour v or reachable from one, which is what the union collects. Bits make duplicates harmless: reaching w along two routes still sets one bit.

## Complexity
$O(m \cdot n / 64)$ word operations and $O(n^2 / 8)$ bytes: for n = 3000 that is about a million bytes and a few hundred thousand ORs. A BFS from every node would be $O(n(n + m))$, fine here too, but bitsets scale much better as m grows.

## Pitfalls
- Adding the counts of the neighbours: a node reachable along two routes is counted twice.
- Processing nodes in topological order instead of reverse: the neighbours' sets aren't ready yet.
- Counting the node itself: the question asks for the other nodes.
