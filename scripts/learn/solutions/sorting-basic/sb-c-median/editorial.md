## Intuition
The median is the value that would sit in the middle if the array were sorted. So sort it and read the middle cell.

## Approach
Sort, print a[(n − 1) / 2]. With n odd that is the exact middle.

For 7 3 9 1 5: sorted 1 3 5 7 9, the middle (index 2) is 5.

## Why it works
In sorted order, index (n − 1)/2 has exactly (n − 1)/2 values at or before it on each side, which is the definition of the median.

## Complexity
O(n log n). Quickselect (next chapter) finds it in O(n) on average, and C++'s `nth_element` does that for you.

## Pitfalls
- Indices start at 0: the middle of 5 values is index 2, not 3.
