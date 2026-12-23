## Intuition
Walking round a convex hull counter-clockwise, you only ever turn left. Sort the nails from left to right: the leftmost and rightmost are surely corners, and the hull splits into a lower chain and an upper chain between them. Build each chain with a stack, throwing away any nail that would make a right turn or go straight on. This is Andrew's monotone chain.

## Approach
1. Sort by x, then y, and remove repeated spots. With fewer than 3 spots, print them as they are.
2. Lower chain: for each nail q left to right, pop the top of the stack while the last two stack nails and q do not turn left (orient ≤ 0); then push q.
3. Upper chain: go right to left over the nails, doing the same, but never pop below the end of the lower chain.
4. The chain now ends where it started; drop that repeated last nail and print the rest.

Sample 1: the lower chain keeps A (0, 1), B (2, 0), D (5, 1), E (6, 4); the upper chain adds F (4, 5) and G (1, 4). The other nails are popped. Sample 2: all nails are on one line, every middle point is popped, and the corners are (0, 0) and (2, 2).

## Why it works
After each step, the stack is the lower hull of the nails seen so far: it turns left everywhere, and every nail seen is on or above it. A popped nail lies on or above the segment that replaces it, so it is never a corner of a larger set. Starting from the smallest (x, y) and going lower chain first gives exactly the required order.

## Complexity
O(n log n) for the sort; each nail is pushed and popped at most twice, so the chains are O(n).

## Pitfalls
- Pop on orient ≤ 0 to drop nails in the middle of an edge; orient &lt; 0 would keep them.
- Remove repeated spots first, or two equal nails make an orientation of 0 in odd places.
- The upper chain must not pop the lower chain: start its bottom at the lower chain's length plus one.
