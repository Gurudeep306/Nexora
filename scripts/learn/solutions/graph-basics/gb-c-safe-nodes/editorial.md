## Intuition
Work backwards from the obvious safe nodes. A node with no outgoing arrows (a dead end) is safe: every route from it has already ended. A node whose arrows **all** lead to safe nodes is safe too. And a node with even one arrow into a cycle, or into something that can reach a cycle, is not.

So: reverse the arrows and peel. Each node keeps a count of its outgoing arrows that are not yet known to lead somewhere safe. Start with the dead ends. When a node becomes safe, every node pointing to it loses one unknown arrow. A node whose count reaches 0 has all its arrows going to safe nodes, so it is safe.

## Approach
1. `out[u]` = number of arrows leaving u. Build the reversed lists `rev[v]` (who points to v).
2. Queue every node with `out = 0`.
3. Pop u, mark it safe, and for each p in `rev[u]`, decrease `out[p]`; if it hits 0, queue p.
4. Print the safe nodes in increasing order (or `0` if none).

## Why it works
Marked nodes are safe: by induction, a node is queued only when every arrow it has leads to an already-safe node, so every route from it ends. Unmarked nodes are unsafe: an unmarked node keeps at least one arrow to another unmarked node, so from it you can keep walking through unmarked nodes forever. In a finite graph, walking forever means revisiting a node, which means reaching a cycle. This is Kahn's algorithm from the next chapter, run on the reversed graph.

## Complexity
$O(n + m)$.

## Pitfalls
- Calling a node safe if *some* route ends: the definition needs *every* route to end.
- Marking only the nodes on cycles as unsafe: nodes that merely lead into a cycle are unsafe too (node 1 in the sample).
- Recursive "is safe?" DFS without memo or colours: exponential on graphs with many paths.
