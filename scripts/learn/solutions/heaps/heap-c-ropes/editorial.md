## Intuition
A rope's length is paid again in every join that contains it, so short ropes should be joined first and long ropes last. Greedy: always join the two shortest ropes. A min-heap hands out the two shortest and takes back their sum.

## Approach
1. Heapify the lengths.
2. While more than one rope remains: pop x and y, add x + y to the cost, push x + y.
3. Print the cost.

For `4 3 2 6`: 2 + 3 = 5, 4 + 5 = 9, 6 + 9 = 15; total 29.

## Why it works
Draw the joins as a binary tree with the ropes as leaves; the total cost is Σ length × depth. Some optimal tree has the two shortest ropes as siblings at the deepest level (swapping a longer rope into that spot never lowers the cost). Joining them first and treating the sum as one rope leaves the same problem with one rope fewer. This is the proof of Huffman coding.

## Complexity
O(n log n). O(n) memory.

## Pitfalls
- The cost reaches about 2·10⁵ · 10⁹ · 18: use 64-bit integers (and it still fits below 2⁶³).
- One rope costs 0.
- Joining in the given order or sorted order once is not optimal: new ropes must re-enter the heap.
