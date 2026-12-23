## Intuition
This is the maximum-XOR walk, but numbers also leave. Keep at every node `cnt`, how many stored numbers pass through it. Adding a number adds 1 along its path, removing subtracts 1, and the query walk treats a child with count 0 as missing.

## Approach
1. Start by adding 0 (30-bit paths, since x ≤ 10⁹ < 2³⁰).
2. `+ x`: walk, creating nodes as needed, `cnt += 1` on each node of the path. `- x`: the same walk with `cnt −= 1`.
3. `? x`: from the root, at bit b take the child for the opposite bit if it exists with `cnt > 0` (add 2^b); otherwise take the other child.

In the sample, the set is {0, 8, 9, 11, 6, 1}; for `? 3` the walk reaches 8 (3 XOR 8 = 11). After `- 8` the 1-branch at bit 3 still holds 9 and 11, and the best is 3 XOR 9 = 10.

## Why it works
`cnt` of a node is the number of stored copies whose top bits match the node's path, so "the branch holds some stored number" is exactly `cnt > 0`. The greedy argument is unchanged: a higher XOR bit outweighs all lower ones. Because 0 is never removed, the root always has a stored path to follow.

## Complexity
O(30) per operation; nodes are never freed, at most 30 per added number.

## Pitfalls
- Checking only that a child exists is wrong after removals: check its count.
- Duplicates: counts, not flags.
