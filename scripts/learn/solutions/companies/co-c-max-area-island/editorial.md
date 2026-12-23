## Intuition
Scan the map. Each time you meet land that has not been counted, flood it: visit every land cell reachable through shared sides, sinking each one (set it to water) so it is never counted again. The flood's size is that island's area.

## Approach
For each cell with `1`: set it to `0`, push it on a stack, and pop cells one by one, pushing each land neighbour (sinking it when pushed) and adding 1 per popped cell. Keep the largest size.

Example: the sample map has islands of sizes 4, 3, 1 and 6 → 6.

## Why it works
A flood from a cell reaches exactly the cells of its island. Sinking on push means each cell enters the stack once, so it is counted once.

## Complexity
O(r·c) time and memory.

## Pitfalls
- Recursive DFS can overflow the call stack on a 500×500 island (250,000 deep): use an explicit stack or a queue.
- Sinking on pop instead of push lets a cell enter the stack several times and be counted twice.
- Only up, down, left and right join cells; diagonals do not.
