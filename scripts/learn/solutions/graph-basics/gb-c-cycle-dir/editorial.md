## Intuition
In a directed graph, meeting an already-visited node is not enough: in 1 → 2, 1 → 3, 3 → 2, node 2 is reached twice but there is no cycle. What matters is whether the visited node is **still open on the current DFS path**. An arrow back into the path you are walking closes a loop. So DFS keeps three colours:
- white: not visited yet;
- grey: entered, and DFS is still inside it (it is on the current path);
- black: finished, everything below it fully explored.

An arrow to a grey node is a cycle. An arrow to a black node is harmless.

## Approach
For every white node, run DFS with an explicit stack and a "next arrow" index per node. Entering a node turns it grey. When looking at arrow u → v: grey v means YES; white v is entered. When u has no arrows left, it turns black and is popped. If all DFS runs finish, print NO.

## Why it works
The grey nodes are exactly the current path from the DFS start to u. If u → v and v is grey, then v reaches u along the path, and the arrow returns to v: a cycle. Conversely, suppose there is a cycle, and let v be its first node that DFS enters. While v is grey, DFS explores everything reachable from v, including the cycle's last node w with the arrow w → v. When DFS looks at that arrow, v is still grey, so the cycle is reported. Black nodes are safe because they were completely explored: if one led back into the current path, that would have been reported while it was being explored.

## Complexity
$O(n + m)$.

## Pitfalls
- Using one "visited" flag: the diamond 1 → 2, 1 → 3, 3 → 2 gets reported as a cycle.
- Forgetting to turn nodes black: a node finished in an earlier branch stays grey and fakes a cycle later.
- Recursion on a chain of 10^5 nodes overflows the stack. The explicit stack with a next-arrow index avoids it.
- Kahn's algorithm (remove nodes with no incoming arrows, one by one) is another way: a cycle exists exactly when some nodes are never removed. It is the heart of the next chapter, topological sort.
