## Intuition
A max-heap keeps the largest value at a[0]. Swap it with the last entry of the heap and it is in its final place; the heap shrinks by one, the new root sinks, and the next largest is on top. The sorted part grows from the right while the heap shrinks on the left, all in the same array.

## Approach
1. Build a max-heap bottom-up: for i = ⌊n/2⌋ − 1 down to 0, sift a[i] down (step to the larger child, right only if strictly larger; swap only if the child is strictly larger).
2. For end = n − 1 down to 1: swap a[0] and a[end], then sift a[0] down inside a[0 … end − 1].

3. Print the array after step 1 and after step 2.

For `5 9 3 7 1 8 2` the build gives `9 7 8 5 1 3 2`, and the rounds place 9, 8, 7, … at the end.

## Why it works
After the build, a[0 … n − 1] is a max-heap. Invariant before each round: a[0 … end] is a max-heap holding the end + 1 smallest values, and a[end + 1 … n − 1] holds the largest values in sorted order. Swapping the root (the maximum of the heap part) to position end extends the sorted part; one sift-down restores the heap on the rest.

## Complexity
O(n) for the build and O(log n) per round: O(n log n) in every case. O(1) extra memory.

## Pitfalls
- Use a **max**-heap for increasing order.
- Sift inside the shrinking heap only: the limit is `end`, not n.
- Heapsort is not stable; it does not matter for plain numbers.
