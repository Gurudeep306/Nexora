## Intuition
BFS explores in rings. First node 1 (distance 0), then all its neighbours (distance 1), then their new neighbours (distance 2), and so on. A queue keeps the rings in order: everyone at distance d leaves the queue before anyone at distance d + 1.

## Approach
Set `dist[1] = 0` and every other `dist = -1` (not seen). Push 1 into a queue. Repeatedly pop u, and for each neighbour v with `dist[v] == -1`, set `dist[v] = dist[u] + 1` and push v. When the queue is empty, print `dist`. Nodes still at −1 were never reached.

## Why it works
Invariant: the queue always holds nodes of at most two consecutive distances, d then d + 1, in that order. So nodes leave in order of distance. When v is first seen from u, any shorter route to v would end at a node w with `dist[w] < dist[u]`, and w was popped earlier and would have seen v first. So the first time is the shortest time, which is why marking on push and never updating is correct.

## Complexity
$O(n + m)$: each node is pushed once, and each edge is looked at twice (once from each end).

## Pitfalls
- Marking a node when it is popped instead of when it is pushed: the same node gets pushed many times, and on dense graphs the queue blows up.
- Using a Python list with `pop(0)`: that is $O(n)$ per pop. Use `deque`, or an array with a head index.
- Deep recursion is not a risk here: BFS is a loop, which is one reason it is safe on 2·10^5 nodes.
