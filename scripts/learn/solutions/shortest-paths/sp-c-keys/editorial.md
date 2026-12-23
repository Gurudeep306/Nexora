## Intuition
Standing on the same cell with different keys in your pocket are different situations: with key a you can pass door A, without it you can't. So the state is (cell, keys held). With at most 6 keys there are 2⁶ = 64 key sets, stored as a bitmask, so at most 30 · 30 · 64 states. Each move costs 1, so plain BFS over states finds the fewest steps.

## Approach
Count the keys k; the goal mask is `2^k − 1`. Start BFS from (start, 0). From (cell, mask), try the four neighbours: skip walls, skip a door whose key bit is not in the mask, and on a key cell add its bit. Visit each (cell, mask) once. The first state popped with the full mask gives the answer; if BFS ends without it, print -1.

## Why it works
Every walk through the maze corresponds to a walk in the state graph with the same number of steps, because the key set at each moment is determined by the cells visited so far. BFS gives the shortest walk to any state with the full mask. Returning to a cell is allowed and sometimes needed (to fetch a key and come back), and states make that safe: you only revisit a cell with a different key set.

## Complexity
$O(r \cdot c \cdot 2^k)$.

## Pitfalls
- A visited array over cells only: you could never come back to a cell after picking up a key.
- Running BFS to each key in a fixed order: the best order is part of the answer.
- Stopping when you step onto the last key versus when you pop it: both work if done consistently.
