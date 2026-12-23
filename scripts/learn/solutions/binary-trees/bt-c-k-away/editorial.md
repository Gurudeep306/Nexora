## Intuition
Child links only go down, but distance k can also go up and over. Add the missing direction: record every node's parent. Now the tree is an ordinary undirected graph with up to three neighbours per node, and "all nodes at distance k" is one BFS from the target.

## Approach
1. Fill `par[child] = node` for every link.
2. BFS from the target node, moving to the left child, the right child and the parent, marking distances.
3. Collect the values of nodes with distance exactly k, sort them, and print (or `NONE`).

On the sample (target 5, k = 2): 7 and 4 below, and 1 across the root: `1 4 7`.

## Why it works
In a tree there is exactly one path between two nodes, and BFS on the undirected version finds its length. The visited mark stops the walk from bouncing back to the node it came from.

## Complexity
O(n log n) with the final sort (O(n) for the BFS), O(n) memory.

## Pitfalls
- Going only downwards: nodes reached through the parent are missed.
- No visited mark: child → parent → child loops forever.
- k larger than the tree: print `NONE`.
