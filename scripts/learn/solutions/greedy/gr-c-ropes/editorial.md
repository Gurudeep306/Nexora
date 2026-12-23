## Intuition
Every join adds the lengths of the two ropes it uses, and a rope's length is paid again in every later join that contains it. So a short rope can afford to be joined many times, a long one should be joined late. Always join the two shortest ropes.

## Approach
Put all lengths in a min-heap. While more than one rope is left: take the two smallest x and y, add x + y to the cost, push x + y back. Print the cost (0 when n = 1).

Example `4 3 2 6`: join 2+3 = 5 (cost 5), then 4+5 = 9 (cost 14), then 6+9 = 15 (cost 29).

## Why it works
The joins form a binary tree whose leaves are the ropes; the total cost is the sum of length × depth. This is exactly the Huffman problem. In some optimal tree the two shortest ropes are siblings at the deepest level (swapping a longer rope down never helps), so joining them first is safe, and the rest is the same problem with one rope fewer.

## Complexity
$O(n \log n)$ time, $O(n)$ space.

## Pitfalls
- The cost reaches about 10¹⁵: use 64-bit integers.
- Sorting once and joining neighbours is wrong: a joined rope must go back into the pool.
