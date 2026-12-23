## Intuition
A second-best spanning tree is one swap away from a best one: add one edge that is not in the tree, which closes a loop, and remove one tree edge from that loop. To lose as little as possible, remove the **largest** tree edge on the loop. One catch: if that edge weighs the same as the added one, the swap gives the same cost, not a strictly larger one; then remove the largest edge that weighs strictly less.

## Approach
Build a minimum spanning tree with Kruskal (cost W). From every node, walk the tree and record, for each target, the largest edge `m1` on the path and the largest edge `m2` strictly smaller than `m1` (or none). For each non-tree edge (u, v, w): if `w > m1[u][v]`, the candidate is `W − m1 + w`; otherwise (w equals m1) use `W − m2 + w` if m2 exists. The answer is the smallest candidate, or -1.

## Why it works
It is a known fact that some second-best tree differs from a minimum one in exactly one edge. Adding a non-tree edge e creates exactly one cycle, the tree path plus e, and removing any edge of that path gives a spanning tree; choosing the largest removable edge with a strict increase gives the cheapest strictly larger tree that uses e. Taking the best over all e covers all one-swap trees.

## Complexity
$O(m \log m + n^2)$ time and $O(n^2)$ memory.

## Pitfalls
- Using only the largest edge: when it equals w, the "second-best" would cost the same as the best.
- Loops (u = v) and spanning trees that are all the same cost: print -1.
- Totals reach 10¹² or more: 64 bits.
