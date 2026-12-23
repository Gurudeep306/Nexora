## Intuition
Counting needs a map from value to count; printing "in order of first appearance" needs the order in which values were first met. Keep both: a map for counts and a list of values in the order they first arrived.

## Approach
For each x: if it is new, append it to `order`; increment `cnt[x]`. Then print `x cnt[x]` for each x in `order`.

## Why it works
Every occurrence adds one to its value's count, and each value enters `order` exactly once, at its first occurrence.

## Complexity
O(n) expected time, O(distinct) memory. In C, sort (value, index) pairs instead: each run of equal values gives a count and its first index; then sort the runs by first index.

## Pitfalls
- Iterating a hash map prints values in an arbitrary order. Python's dict and JavaScript's Map do keep insertion order; C++'s unordered_map and Java's HashMap do not.
