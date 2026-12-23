## Intuition
First count how often each value appears. Then the order is a two-key comparison: higher count first, smaller value first on a tie. Because ties on count are broken by value, all copies of a value end up together.

## Approach
Count with a hash map (or sort once and measure runs). Sort the distinct values by (−count, value), then print each value count times.

For 4 6 2 6 4 4 2: counts 4→3, 6→2, 2→2. Order: 4 (3 times), then 2 and 6 (2 each, smaller first): 4 4 4 2 2 6 6.

## Why it works
The key (−count, value) is different for different values, so it fixes one order of the distinct values, which is exactly the required one; writing each value count times reproduces the array's contents.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- Sorting the elements by count alone can interleave two values with the same count; the value tie-break keeps them grouped.
