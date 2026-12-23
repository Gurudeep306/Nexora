## Intuition
A server's message can come back exactly when the server sits in a strongly connected component with at least one other server, or it has a link to itself. So count the servers in components of size two or more, plus servers with a self-link in a component of size one.

## Approach
Run Tarjan (iterative) and count the size of every component. Mark servers with a link to themselves. Count servers whose component has size ≥ 2 or that are marked.

## Why it works
If u and v ≠ u share a component, u → … → v → … → u is a closed walk through u. Conversely, a closed walk from u through another server v puts v in u's component. The only closed walk that never leaves u is a self-link.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Forgetting self-links: a component of size 1 can still be on a loop.
- Counting components instead of servers.
