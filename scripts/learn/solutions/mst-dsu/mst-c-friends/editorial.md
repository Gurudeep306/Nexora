## Intuition
Friend groups only ever merge: nobody stops being friends. A union-find (disjoint set union) keeps exactly that. Every group has one representative, its root, and two people are in the same group exactly when their roots are the same.

## Approach
Keep `parent[x]` (each person starts as their own root). `find(x)` follows parents up to the root. For `1 a b`, find both roots and, if they differ, hang one under the other. For `2 a b`, print YES when `find(a) == find(b)`. Hang the smaller tree under the bigger one and point visited nodes straight at the root as you go, so every operation stays almost constant time.

## Why it works
A union only ever joins two whole groups, and a group's members are exactly the nodes in its tree. So "same root" means "same group" after every event. Friends of friends end up in one tree because each friendship merged their trees.

## Complexity
$O((n + q) \, \alpha(n))$ time, where $\alpha$ is the inverse Ackermann function (at most 4 in practice), and $O(n)$ memory.

## Pitfalls
- Comparing `parent[a] == parent[b]` instead of the roots: two people can share a group but not a parent.
- A union of two people already in one group must change nothing.
- Recursive `find` without union by size can recurse 2·10⁵ deep on a chain; use the loop.
