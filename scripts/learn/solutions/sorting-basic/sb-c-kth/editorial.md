## Intuition
In sorted order the k-th smallest value is simply the value at index k − 1. Repeats count separately, and sorting keeps every copy.

## Approach
Sort, print a[k − 1].

For 7 10 4 3 20 15 with k = 3: sorted 3 4 7 10 15 20, index 2 holds 7.

## Why it works
After sorting, exactly k − 1 values sit before index k − 1 and each is no larger than it, so it is the k-th smallest.

## Complexity
O(n log n). For one query, quickselect or C++'s `nth_element` is O(n) on average; for small k, k rounds of selection sort are O(n · k).

## Pitfalls
- k counts from 1, arrays from 0.
