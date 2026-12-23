## Intuition
Only the order of the values matters, not their size. Sort the distinct values once; a value's rank is its position in that sorted list, found by binary search.

## Approach
Copy the values, sort the copy and remove repeats to get u. For each original value x, print the index of x in u (a lower bound finds it, since x is in u).

For 1000000 7 300 7 1000000000 42 300: u = 7, 42, 300, 1000000, 1000000000. The ranks are 3 0 2 0 4 1 2.

## Why it works
u is sorted and has each distinct value once, so the index of x in u is exactly the number of distinct values smaller than x. Equal values get the same index, and a smaller value always gets a smaller index.

## Complexity
O(n log n) for the sort and the n binary searches. O(n) memory.

## Pitfalls
- Values reach 10¹⁸: use 64-bit integers, and BigInt in JavaScript (doubles lose precision above 2⁵³).
- Remove repeats before ranking, or equal values get different ranks.
