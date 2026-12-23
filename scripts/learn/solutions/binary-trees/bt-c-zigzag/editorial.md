## Intuition
Zigzag is plain level order with every second line reversed. Collect each level left to right as usual, and flip the odd-numbered ones before printing.

## Approach
Run the level-by-level BFS from **Level order, one line per level**. For level number k (starting at 1): if k is even, print the level's values from right to left; otherwise left to right. Always build the next level in the normal left-to-right order.

## Why it works
The BFS lists are correct left-to-right levels (see the level-order problem). Reversing a correct list for printing gives the right-to-left reading, and since the next level is built from the unreversed list, later levels stay correct.

## Complexity
O(n) time, O(width) memory.

## Pitfalls
- Reversing the list you then expand: the next level comes out in the wrong order, and the error compounds.
- Pushing children right-first on reversed levels with a single deque works but is easy to get wrong; printing in reverse is simpler.
