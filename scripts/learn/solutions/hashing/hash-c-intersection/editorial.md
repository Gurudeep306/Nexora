## Intuition
Put one array in a set; then a value of the other array is common exactly when the set contains it.

## Approach
1. Build set A from the first array.
2. For each value of the second array that is in A, add it to the result set (a set, so each common value appears once).
3. Sort the result and print it, or EMPTY.

## Why it works
A value is printed if and only if it occurs in both arrays, and the result set removes repeats.

## Complexity
O(n + m) expected for the sets, plus O(k log k) to sort the k common values.

## Pitfalls
- Duplicates: [1, 2, 2, 1] and [2, 2] share only the value 2, printed once.
- Print EMPTY (not an empty line) when nothing is shared.
