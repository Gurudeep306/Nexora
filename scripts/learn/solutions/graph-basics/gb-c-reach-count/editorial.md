## Intuition
A post spreads along "follows" arrows: from u to everyone following u, then to everyone following them. The set of people who see it is everything reachable from s along those arrows. Count it with one traversal.

## Approach
Build the directed list `adj[u]` (u's posts reach v). DFS from s with an explicit stack, marking each person the first time they are reached and adding one to a counter. Start the counter at 1 for s.

## Why it works
The traversal visits exactly the nodes reachable from s, each once, because a node is counted only at the moment it is first marked. Cycles (1 → 2 → 3 → 1) do not inflate the count: a person who already saw the post is never counted again.

## Complexity
$O(n + m)$.

## Pitfalls
- Counting every time someone is reached: in a cycle the same person would be counted over and over.
- Following arrows backwards: `u v` means the post moves from u to v, not the other way.
- Forgetting s itself.
