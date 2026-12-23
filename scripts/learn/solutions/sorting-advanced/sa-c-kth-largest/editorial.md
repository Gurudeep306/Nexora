## Intuition
The k-th largest of n values is the value at index n − k of the sorted order. You can sort, but you only need one position, so quickselect finds it without ordering everything else.

## Approach
Quickselect for index t = n − k: partition the current range around a random pivot; if the pivot lands at t, done; otherwise continue only on the side that contains t. A three-way partition keeps it fast when many values are equal. (C++ also has `nth_element`.)

For 3 2 1 5 6 4 with k = 2: t = 4, and sorted order 1 2 3 4 5 6 has 5 there.

## Why it works
After a partition, the pivot is in its final sorted position, every value to its left is ≤ it and every value to its right is ≥ it. So index t lies in exactly one side, and the other side can never contain the answer.

## Complexity
Average O(n) with random pivots; the worst case O(n²) is extremely unlikely. Sorting gives O(n log n), and a min-heap of the k largest gives O(n log k).

## Pitfalls
- k = 1 is the maximum: index n − 1, not n − k + 1.
- A fixed pivot (first or last value) can be made slow by sorted input.
