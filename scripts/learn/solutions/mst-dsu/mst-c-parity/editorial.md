## Intuition
Write $p_i$ for the parity of the first i bits ($p_0 = 0$). The bits a … b have an odd count of 1s exactly when $p_{a-1} \ne p_b$. So every statement is "these two prefix parities are equal" or "different": a graph of n + 1 nodes whose edges carry 0 or 1.

## Approach
Use a union-find where each node also stores `x[v]`, its parity relative to its parent. `find` compresses the path and turns `x[v]` into the parity relative to the root. For a statement (a − 1, b, w): if both are in one group, it is consistent only if `x[a−1] xor x[b] = w`; at the first contradiction, print its index. Otherwise join the roots, setting `x[ra] = x[a−1] xor x[b] xor w`. If nothing contradicts, print m.

## Why it works
Inside a group, all parities are fixed relative to the root, so the relation between any two members is forced: it is the xor of their parities to the root. A new statement inside a group either agrees with that forced value or contradicts it. Between groups, the two roots are free relative to each other, so exactly one choice of `x[ra]` makes the statement true, and it keeps everything else consistent.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Off by one: the statement links node a − 1 with node b, not a with b.
- When compressing, the parity to the root is the xor along the whole path; update the nodes from the root side down.
