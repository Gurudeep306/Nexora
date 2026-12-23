## Intuition
A tree has two properties: connected, and no cycle. Checking both is easy, but there is a shortcut. A graph on n nodes is a tree exactly when it is connected **and** has n − 1 edges. So count the edges first, then run one traversal.

## Approach
If m ≠ n − 1, print NO. Otherwise BFS from node 1 and count the nodes reached. Print YES if all n were reached.

## Why it works
Any connected graph on n nodes has at least n − 1 edges, and it has exactly n − 1 precisely when removing any edge would disconnect it, which means no edge lies on a cycle. So "connected with n − 1 edges" is the same as "connected with no cycle", which is the definition of a tree. Note the traps the count alone misses: a triangle plus a lonely node has 3 = n − 1 edges on 4 nodes but is not connected.

## Complexity
$O(n + m)$, and $O(1)$ when the edge count already fails.

## Pitfalls
- Checking only m = n − 1: a cycle in one place and a disconnected node elsewhere passes the count.
- Checking only connectivity: a connected graph with a cycle is not a tree.
- n = 1 with no edges is a tree (a single node).
