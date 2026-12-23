## Intuition
In a DAG a walk can never visit a node twice: coming back would close a cycle. So any walk along arrows ends after at most n − 1 steps, at a node with no way out (a **sink**). Here the walk is fixed: always take the arrow to the smallest node.

## Approach
For each node keep `nxt[u]`, the smallest node it points to (0 if none). Start at s and follow `nxt` while it is not 0, counting steps.

## Why it works
The walk's rule picks exactly one next node, so the walk is unique. Because the graph has no cycle, every step goes to a node never seen before on this walk, so after at most n − 1 steps there is nowhere new to go and the walk stops at a sink.

## Complexity
$O(n + m)$: one pass over the arrows, then at most n steps.

## Pitfalls
- Storing the first arrow read instead of the smallest target.
- Guarding with a visited set "just in case": on a DAG it is never needed, and the statement promises no cycle.
- Counting nodes instead of arrows: a walk that never moves has 0 steps.
