## Intuition
For one pair of towns, the gentlest route is a **minimax path**: it minimises the largest edge. One tree holds a minimax path for every pair at once: the minimum spanning tree. So build it once, and each question becomes "what is the largest edge on the tree path from a to b?".

## Approach
Run Kruskal to get the tree. Then, from every node s, walk the tree (DFS or BFS) and record `mx[s][v]`, the largest edge on the path from s to v: `mx[s][v] = max(mx[s][u], w(u, v))` when stepping from u to v. Answer each question with `mx[a][b]`.

## Why it works
Suppose the tree path from a to b has largest edge e of weight L. Removing e splits the tree into two parts, one with a and one with b. Kruskal took e, so it was the lightest edge crossing that split (an edge lighter than L crossing it would have been taken instead). Every route from a to b crosses the split, so it uses an edge of weight ≥ L. The tree path achieves L, so it is optimal.

## Complexity
$O(m \log m + n^2 + q)$ time and $O(n^2)$ memory for the table.

## Pitfalls
- Running a search per question: 10⁵ questions × 1500 nodes is too slow; precompute the table (or use binary lifting for larger n).
- a = b must print 0.
