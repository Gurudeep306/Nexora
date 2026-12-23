## Intuition
Every path joins a node to its parent. Whether the path above u is watched depends only on whether u or its parent has a guard. So for each subtree, two numbers suffice: the fewest guards with a guard at its root, and the fewest without one.

## Approach
- `in[u]` = fewest guards in u's subtree with a guard at u; `out[u]` = fewest with no guard at u.
- Children first:
  - `in[u] = 1 + Σ min(in[c], out[c])`: u watches every path to its children.
  - `out[u] = Σ in[c]`: with no guard at u, each child must hold one to watch the path to u.
- Answer: `min(in[1], out[1])`.

In the first sample, guards at 2 and 3 watch all five paths (1–2, 1–3, 2–4, 2–5, 3–6), and one guard cannot, so the answer is 2.

## Why it works
A path (c, u) is watched exactly when c or u has a guard. Fixing u's choice decides each child path's needs, and the subtrees below different children share nothing, so each picks its best independently. This is minimum vertex cover on a tree.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- A leaf has `in = 1` and `out = 0`.
- Greedy "put a guard at the parent of every uncovered leaf" also works, but the DP needs no proof and adapts to weights.
- Don't recurse on deep trees: use the reverse BFS order.
