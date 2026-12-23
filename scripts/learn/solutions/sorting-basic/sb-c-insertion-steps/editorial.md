## Intuition
Print the state of insertion sort after each key is inserted. The sorted prefix grows by one each line, and the values to its right are still untouched.

## Approach
For i = 1 … n − 1: key = a[i]; shift every bigger value of a[0 … i − 1] one cell right; drop key into the gap; print the array. If n = 1 there are no steps, so print the array once.

For 5 2 4 6 1 3 the first line is 2 5 4 6 1 3 (2 slid before 5), the second 2 4 5 6 1 3.

## Why it works
This is insertion sort, with a print after each insertion. Before step i the prefix a[0 … i − 1] is sorted, the shifts keep it sorted, and the key lands just after the last value ≤ key.

## Complexity
O(n²) for the sort and O(n²) characters of output; n ≤ 300 keeps both small.

## Pitfalls
- A step where nothing moves still prints a line.
- Stop the shifts at the first value ≤ key, not < key, to keep the sort stable.
