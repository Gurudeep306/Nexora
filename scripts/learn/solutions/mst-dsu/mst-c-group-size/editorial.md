## Intuition
A plain union-find that always hangs the first root under the second can build one long chain: merging 2 into 1, 3 into 2, … gives a tree of height n, and every `find` walks all of it. Two small rules fix this: hang the **smaller** tree under the bigger one, and **compress** paths as you walk them.

## Approach
Keep `parent` and, for every root, `size` (the number of nodes in its tree). `find` walks up and points each visited node at its grandparent (path halving). A union finds both roots and, if different, hangs the smaller tree under the larger and adds the sizes. A question prints `size[find(a)]`.

## Why it works
With union by size, a node's tree at least doubles every time the node gets deeper, so no tree is deeper than $\log_2 n$. Path compression flattens the paths that are actually used. Together they give an amortised cost of $\alpha(n)$ per operation (Tarjan, 1975). The size is only correct at the root, which is why the answer reads it there.

## Complexity
$O((n + q)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Reading `size[a]` instead of `size[find(a)]`.
- Updating the size of the root that was hung below instead of the new root.
- A union of a with itself (or with someone already in the group) must not double the size.
