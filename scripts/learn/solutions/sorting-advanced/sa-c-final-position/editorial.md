## Intuition
A value's final index after sorting is just the number of values that end up before it. For a stable sort those are the values that are smaller, plus the equal values that started earlier. This is exactly what a partition works out for its pivot, without sorting anything.

## Approach
Let x = a[p]. Count the values with a[i] < x over the whole array, and the values with a[i] = x among indices i < p. Print the sum.

For 5 3 5 1 5 with p = 2: two values are smaller (3 and 1), and one equal 5 comes before index 2. Answer 3.

## Why it works
A stable sort orders by value and then by original index. So the values placed before a[p] are exactly those with a smaller value, or the same value and a smaller index. Their count is the 0-based index of a[p].

## Complexity
O(n) time, O(1) extra memory. Sorting would be O(n log n).

## Pitfalls
- Count equal values only on the left of p; counting all of them gives the last position of the group.
- p is 0-based.
