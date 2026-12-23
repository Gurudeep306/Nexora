## Intuition
Colour one person, then every neighbour must get the other colour, their neighbours the first colour, and so on. BFS does this layer by layer. If an edge ever joins two people of the same colour, two teams are impossible.

## Approach
`col[u] = −1` for all. For each uncoloured u (the graph may have several parts): colour it 0 and BFS; an uncoloured neighbour gets `1 − col`, a neighbour with the same colour means NO. If every part finishes, YES.

## Why it works
In a connected part, the colour of every person is forced once the first is chosen, so a clash means no split exists. If no clash happens, the colouring itself is a valid split. (Equivalently: a graph splits into two teams exactly when it has no cycle of odd length.)

## Complexity
O(n + m) time and memory.

## Pitfalls
- Starting BFS only from person 1 misses the other parts.
- Recursive DFS can overflow on a long path of 10⁵ people.
