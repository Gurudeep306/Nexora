## Intuition
Many problems care only about how values compare, not about the values themselves. Replacing each value by its rank among the distinct values keeps every comparison the same, and the ranks 0 … m − 1 can index an array, a counter or a Fenwick tree.

## Approach
Copy the array, sort the copy and remove repeats: this is the list of keys. Each value's rank is its index in the keys, found by binary search (or a hash map from key to index).

For 1000 −5 70 1000 3 70: keys −5 3 70 1000, ranks 3 0 2 3 1 2.

## Why it works
The keys are sorted and distinct, so x < y exactly when index(x) < index(y), and x = y exactly when the indices are equal.

## Complexity
O(n log n) time for the sort and the binary searches, O(n) memory.

## Pitfalls
- Remove duplicates before ranking, or equal values get different ranks.
- Binary search with lower_bound (the first key ≥ x), which is the key itself.
