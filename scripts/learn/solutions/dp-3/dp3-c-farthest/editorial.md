## Intuition
The farthest node from u is either below u (in its subtree) or reached by first going up to its parent. The "below" part is one tree DP. The "up" part can be passed from parent to child: from c, going up to p, you can continue up from p, or go down from p into a **different** child. To know p's best downward chain that avoids c, keep p's two best chains and which child gives the best one.

## Approach
1. Children first: `d1[u]`, `d2[u]` = the two longest downward chains from u (through different children), and `via[u]` = the child of the longest.
2. Parents first: for a child c of p, `other = d2[p]` if `via[p] = c`, else `d1[p]`. Then `up[c] = 1 + max(up[p], other)` (`up[root] = 0`).
3. Answer for u: `max(d1[u], up[u])`.

## Why it works
Any path leaving u either goes down into u's subtree (best `d1[u]`) or takes the edge to its parent first. After that edge, it either keeps going up (best `up[p]`) or turns down into a sibling's branch (best chain from p avoiding c). Keeping the top two chains of p is enough, because only one child, c, is excluded at a time.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Using `d1[p]` for every child gives wrong answers when c itself is the child on p's longest chain.
- Ties: if two children give the same longest chain, `d2[p] = d1[p]`, and either one may be `via`; the formula still works.
- Don't recurse on deep trees.
