## Intuition
Every combination 0000 … 9999 is a node: 10,000 of them. Two combinations are joined if one wheel turn changes one into the other, so each node has exactly 8 neighbours (4 wheels × up or down). Dead combinations are nodes you may not enter. Fewest turns is then BFS from 0000.

## Approach
Store combinations as numbers 0 … 9999 and keep a `dead` flag per number. If 0000 is dead, print -1. Otherwise BFS: pop a combination, and for each wheel i (place value 1, 10, 100, 1000) produce the two neighbours with that digit plus or minus one, wrapping 9 ↔ 0. Push each neighbour that is neither dead nor seen. Print the distance when the target is popped, or -1 if the queue empties.

## Why it works
It is BFS on an implicit graph with 10,000 nodes and unit edges, so the first visit to the target uses the fewest turns. Dead nodes are simply never entered, which matches "the lock jams". A wall of dead combinations around the target (all 8 of its neighbours) makes it unreachable, and BFS reports that by running out of queue.

## Complexity
$O(10^4 \cdot 8)$ at most, whatever k is. Reading the k dead combinations is $O(k)$.

## Pitfalls
- Forgetting the wrap-around: 0 turned down is 9, not −1.
- Checking only the target for deadness: 0000 itself can be dead, and then no move is possible.
- Using strings in a slow language: fine here, but numbers plus a 10,000-cell array are faster and simpler.
