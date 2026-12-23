## Intuition
The answer is about positions, so sort the positions themselves and leave the values where they are. Compare two positions by their values, and on a tie by the positions, which makes the order unique.

## Approach
Make the list 0 … n − 1, sort it by (a[i], i), and print each entry plus one. A stable library sort with key a[i] gives the same order.

For 30 10 20 10: values with positions are (10, 2), (10, 4), (20, 3), (30, 1), so the answer is 2 4 3 1.

## Why it works
Sorting pairs (value, index) orders by value first, and equal values by index, exactly as required. Every index appears once, so the output is a permutation of 1 … n.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- Without the index tie-break, an unstable sort (C++ `sort`, C `qsort`) can put equal values in either order.
- Print 1-based positions.
