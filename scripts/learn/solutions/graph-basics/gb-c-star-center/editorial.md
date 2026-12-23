## Intuition
In a star every edge touches the centre. So the centre is in the first edge and also in the second edge, and no other node is in both. Two edges are enough.

## Approach
Read the first two edges `a b` and `c d`. If `a` equals `c` or `d`, the centre is `a`; otherwise it is `b`. Ignore the rest of the input.

## Why it works
Every edge of a star is (centre, leaf). The first two edges have different leaves (no edge repeats), so their only shared node is the centre. Since n ≥ 3 there are always at least two edges.

## Complexity
$O(1)$ work after reading two edges. Counting degrees and picking the node with degree n − 1 also works in $O(n)$, and is the general method when the graph might not be a star.

## Pitfalls
- Assuming the centre is written first in each edge: the input writes edges in either direction.
- Comparing only `a == c`: the centre might be `a == d` or `b == c`. Check membership in the pair.
