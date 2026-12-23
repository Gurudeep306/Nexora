## Intuition
Walk once, remembering what has been printed in a set. A value is printed the first time it is seen and skipped afterwards.

## Approach
For each x: if x is not in `seen`, print it and add it.

## Why it works
The first occurrence of each value finds it absent from the set; every later occurrence finds it present. The walk is in input order, so the output keeps the original order.

## Complexity
O(n) expected time with a hash set, O(n) memory. Without a hash set (as in C), sort (value, index) pairs to find each value's first index, then print those values in index order: O(n log n).

## Pitfalls
- Sorting the values and printing distinct ones loses the original order.
