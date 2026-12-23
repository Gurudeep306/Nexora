## Intuition
A position with no move is lost for the player to move. A position is **won** if some move leads to a lost position (move there and the opponent is stuck with it), and **lost** if every move leads to a won position. Each node depends only on the nodes it points to, so settle them in reverse topological order.

## Approach
Get a topological order with Kahn's algorithm and walk it backwards. For each node u, mark it W if any arrow `u → v` reaches a node marked L; otherwise mark it L (this includes nodes with no arrows). Print the marks for nodes 1 … n.

## Why it works
This is backward induction. In reverse topological order every node u points to is already marked correctly. If some v is L, the first player moves to v and then wins, because the opponent now faces a lost position. If every v is W, any move hands the opponent a win. The game always ends because the DAG has no cycle.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Marking a node W when **all** its moves are W: the condition is "some move to L".
- Forgetting that a node with no moves is L.
- Processing in topological order instead of reverse: the neighbours aren't settled yet.
