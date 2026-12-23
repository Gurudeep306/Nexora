## Intuition
Fire spreading one step per minute to every neighbour is exactly breadth-first search: a node catches fire at the minute equal to its distance from the start. The whole tree burns when the farthest node does.

## Approach
1. Record every node's parent, so each node knows all its neighbours (left, right, parent).
2. BFS from the starting node, computing distances.
3. Print the largest distance.

On the first sample (start 3), the farthest node is 9 or 2, four edges away: 4 minutes.

## Why it works
By induction on minutes: after t minutes the burning nodes are exactly those within distance t, because each minute adds all neighbours of burning nodes. So the last node to burn is the farthest one.

## Complexity
O(n) time and memory.

## Pitfalls
- Spreading only downwards: fire also climbs to the parent.
- A one-node tree burns at minute 0.
