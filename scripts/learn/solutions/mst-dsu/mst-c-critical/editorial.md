## Intuition
Two quick experiments classify an edge. Leave it out: if the best cost goes up (or the graph falls apart), every minimum tree needs it, so it is **critical**. Otherwise force it in first: if the best cost stays the same, some minimum tree uses it, so it is **possible**. If even forcing it in costs more, no minimum tree uses it.

## Approach
Sort edges once. Compute the best cost W with Kruskal. For each edge e: run Kruskal skipping e; if the result is larger than W or not connected, e is C. Otherwise run Kruskal with e united first and its weight added; if the result equals W, e is P; else N. Loops are N.

## Why it works
If every minimum tree contains e, removing e removes all of them, so the best cost rises or the graph disconnects; and conversely. If some minimum tree contains e, then Kruskal started from e still reaches W (the forced edge can be completed to that tree greedily); if none does, any tree containing e costs more than W.

## Complexity
$O(m \log m + m \cdot m\,\alpha(n))$ time, about 3.6·10⁵ steps here; $O(n + m)$ memory. (With bigger limits, group equal weights and find bridges instead.)

## Pitfalls
- An edge whose removal disconnects the graph is critical, not an error.
- Two parallel edges of the same minimal weight are both P, not C.
