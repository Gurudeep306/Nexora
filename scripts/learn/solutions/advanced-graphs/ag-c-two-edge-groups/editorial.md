## Intuition
Inside a storm-proof district every road lies on a cycle, so the districts are what is left after deleting every bridge. Deleting one bridge splits one piece into two, so you do not even have to search again: districts = pieces of the map + bridges.

## Approach
Run the low-link DFS once. Count the DFS roots (the pieces of the map) and the bridges. Print their sum.

## Why it works
Two towns are in one district exactly when they are joined after all bridges are removed (a non-bridge road is on a cycle, so it survives any single closure together with its detour). Each bridge, when removed, increases the number of pieces by exactly one, and removing one bridge never turns another road into or out of a bridge.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Towns with no roads are districts on their own.
- Counting only bridges + 1 assumes the map is in one piece.
