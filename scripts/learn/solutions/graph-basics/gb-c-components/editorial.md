## Intuition
Pick any node you have not visited yet. A traversal from it (BFS or DFS) paints its whole component. Then pick the next unvisited node and paint again. Each fresh start is a new component, so the answer is the number of times you had to start.

## Approach
Keep `seen[]`. For s = 1 … n: if s is unseen, add one to the count and run BFS from s, marking everything it reaches. Print the count.

## Why it works
A traversal from s marks exactly the nodes connected to s, which is s's component. After it, no node of that component is unseen, so the outer loop never starts inside it again. Every node is in some component, so every component gets exactly one start.

## Complexity
$O(n + m)$ in total. Each node is marked once across all the traversals, and each edge is looked at twice.

## Pitfalls
- Clearing `seen` between starts: then the same component is counted many times and the run becomes $O(n(n + m))$.
- Forgetting isolated nodes: a node with no edges is a component of size 1.
- Recursive DFS on a long chain overflows the stack. An iterative BFS or DFS does not.
