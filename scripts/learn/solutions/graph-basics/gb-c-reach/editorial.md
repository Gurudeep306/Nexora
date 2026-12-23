## Intuition
"Can I drive from a to b?" is reachability: start at a, follow every street you can, and see whether b ever gets visited. Any full traversal works, DFS or BFS. The only care point is direction: a street u → v can be driven only from u.

## Approach
Build a directed adjacency list (`adj[u]` gets v only). Mark a seen and push it on a stack. Pop u and push every unseen v in `adj[u]`, marking it. At the end, answer YES if b is marked.

## Why it works
The traversal marks exactly the junctions reachable from a by following streets forwards: everything it marks has a path from a (it was reached along a street), and everything with a path from a gets marked (the next junction on that path is pushed when its predecessor is popped). So b is marked exactly when it is reachable. When a = b, the answer is YES with no streets at all.

## Complexity
$O(n + m)$.

## Pitfalls
- Adding streets in both directions: that answers a different question (could you walk there, ignoring one-way signs).
- Reachability is not symmetric in directed graphs: a reaching b says nothing about b reaching a. The two sample cases show both.
