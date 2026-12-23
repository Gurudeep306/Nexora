## Intuition
Every server receives the message along its fastest route from s, so the time until all have it is the **largest** shortest-path distance. Weights are positive, so Dijkstra's algorithm finds every shortest distance.

## Approach
Dijkstra from s with a min-heap of (distance, server). Pop the closest unsettled server, settle it, and push its neighbours with distance + w. When the heap is empty, print −1 if any server is unsettled, else the largest settled distance.

Example: from server 2 with links 2→1, 2→3, 3→4 (each 1), server 4 is last at time 2.

## Why it works
With non-negative weights, the closest unsettled server cannot be reached more cheaply through any other unsettled server, since that route is already at least as long before the last link. So its distance is final when popped. The message reaches server v at time dist(v), and everyone has it at the largest of those.

## Complexity
O((n + m) log m) time, O(n + m) memory.

## Pitfalls
- Using the *sum* of distances or the shortest-path *tree* weight: the answer is the maximum distance.
- Distances reach 10¹⁴: 64-bit.
- BFS ignores weights; Bellman–Ford is O(n·m), too slow here.
