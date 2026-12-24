## Intuition
A max-heap keeps the largest value at a[0]. Swap it with the last entry of the heap and it is in its final place; the heap shrinks by one, the new root sinks, and the next largest is on top. The sorted part grows from the right while the heap shrinks on the left, all in the same array.

## Approach
1. Build a max-heap bottom-up: for i = ⌊n/2⌋ − 1 down to 0, sift a[i] down (step to the larger child, right only if strictly larger; swap only if the child is strictly larger).
2. For end = n − 1 down to 1: swap a[0] and a[end], then sift a[0] down inside a[0 … end − 1].

3. Print the array after the build and after each of the first k rounds.

## Why it works
This is heapsort stopped early. After round r the last r positions hold the r largest values in order, and a[0 … n − 1 − r] is a max-heap of the rest, which is what each printed line shows.

## Complexity
O(n + k log n) for the work, plus O(n·k) to print k + 1 full arrays.

## Pitfalls
- Print the whole array each time, heap part and sorted part together.
- The tie rule matters here: with equal values, a different choice of child gives a different (also valid) array, so follow it exactly.
