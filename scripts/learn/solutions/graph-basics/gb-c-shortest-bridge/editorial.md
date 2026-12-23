## Intuition
Two phases. First find one whole island with a flood (DFS). Then ask: how far is the nearest cell of the other island from **any** cell of this one? That is a multi-source BFS starting from every cell of the first island at distance 0, spreading through water. The first time it touches land that is not part of the first island, the distance so far is the number of water cells to fill.

## Approach
1. Find the first land cell in reading order and flood its island, putting every cell in the queue with distance 0.
2. BFS: pop a cell; for each unvisited neighbour, if it is land, it belongs to the second island, so print the current cell's distance. Otherwise give it distance + 1 and push it.

## Why it works
The bridge cells form a path of water from the first island to the second, and its length in water cells is the distance between the islands minus one. Multi-source BFS from the whole first island computes, for each water cell, the fewest water cells needed to reach it from that island (a cell next to the island has distance 1, meaning one cell turned). When BFS first steps onto the second island from cell u, `dist[u]` water cells were needed, and because BFS goes in order of distance, no smaller bridge exists.

## Complexity
$O(RC)$: the flood and the BFS each visit every cell at most once.

## Pitfalls
- Running BFS from one cell of the first island only: the bridge may start from a different cell far away.
- Off-by-one: the answer counts water cells turned, which is the distance of the last water cell, not the distance to the other island's cell.
- Islands that touch diagonally still need a bridge cell (second edge case: answer 1).
