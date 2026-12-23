## Intuition
The path between two nodes climbs from one of them up to their LCA and then goes down to the other. With depths measured from the root, the climb is `depth(a) − depth(lca)` edges and the descent `depth(b) − depth(lca)`.

## Approach
1. One walk from the root gives every node's depth (and lets you find a and b by value).
2. Find the LCA with the recursive search from "Lowest common ancestor".
3. Print `depth(a) + depth(b) − 2 · depth(lca)`.

On the sample tree, 7 and 8: depths 3 and 2, LCA 3 at depth 0 → 5 edges.

## Why it works
In a tree the path between two nodes is unique and passes through their LCA, since the LCA is where their root paths meet. Both legs are vertical, so their lengths are depth differences.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Equal values: the distance is 0.
- Counting nodes instead of edges.
