## Intuition
This is counting islands where every letter is its own kind of land. Scan the grid; each unvisited cell starts a new region, and a flood fill from it marks every cell of the same letter reachable through shared sides.

## Approach
For each cell not yet seen: count++, mark it, and flood with an explicit stack, moving only to unseen neighbours with the same letter. Print the count.

Example: `aabb / abbb / ccbb` → one a region, one b region, one c region → 3.

## Why it works
A flood from a cell visits exactly its region; marking cells as seen means each region starts a flood once.

## Complexity
O(r·c) time and memory.

## Pitfalls
- Recursion can go 250,000 deep on a 500×500 grid of one letter: use a stack.
- Compare with the letter of the cell you came from, not a fixed letter.
