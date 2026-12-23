## Intuition
Both methods end with a heap, but they spend their swaps in opposite places. Sift-up work is a node's *depth*, and most nodes are deep. Sift-down work is a node's *height*, and most nodes are low. Counting both on the same input makes the O(n log n) against O(n) difference concrete.

## Approach
1. Copy the input. Push its values one by one into an empty array, sifting each up while its parent is strictly larger; add up the swaps.
2. On the original array run bottom-up build-heap (sift down from ⌊n/2⌋ − 1 to 0, tie rules as stated); add up the swaps.
3. Print both totals.

For `9 8 7 6 5 4 3 2 1` pushing makes 16 swaps (every value climbs to the root) and build-heap makes 7.

## Why it works
Each count is just a simulation of the stated procedure. The gap is the lesson: on decreasing input every pushed value climbs its full depth, Θ(n log n) in total, while build-heap is bounded by n.

## Complexity
O(n log n) for the pushes, O(n) for build-heap. O(n) memory for the copy.

## Pitfalls
- Run the two methods on separate copies of the input.
- Use 64-bit counters: n log n swaps can exceed 2³¹ for large n.
