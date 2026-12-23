## Intuition
This is the component-counting loop with one more number kept per start: how many nodes that traversal painted. The biggest of those sizes is the answer.

## Approach
For s = 1 … n, if s is unseen, BFS from it and count the nodes it marks (the queue length at the end is exactly that). Keep the maximum.

## Why it works
Each traversal marks exactly one whole component, so its count is that component's size. Every component is traversed exactly once, so the maximum over the traversals is the largest component.

## Complexity
$O(n + m)$.

## Pitfalls
- Counting edges instead of nodes: a triangle has 3 edges and 3 nodes, but a path of 3 nodes has only 2 edges.
- An empty graph (m = 0) still has components of size 1, so the answer is 1, never 0.
