## Intuition
This is the reader and writer pattern from the same-direction lesson. j reads every value; i is where the next "smaller than the pivot" value will be written. Everything left of i is smaller than the pivot.

## Approach
pivot = a[n − 1], i = 0. For j from 0 to n − 2: if a[j] < pivot, swap a[i] and a[j], then i += 1. Finally swap a[i] with a[n − 1]: the pivot lands at index i. Print i and the array.

For 3 8 2 5 1 4 7 6 (pivot 6): the smaller values 3, 2, 5, 1, 4 are swapped to the front, i ends at 5, and the last swap gives 3 2 5 1 4 6 7 8 with the pivot at index 5.

## Why it works
Invariant before each j: a[0..i − 1] < pivot and a[i..j − 1] ≥ pivot. A small a[j] swaps with the first big value at a[i] (or with itself), which keeps both parts. At the end a[i] is the first value ≥ pivot (or the pivot itself), so swapping it to the back puts the pivot between the two parts.

## Complexity
O(n) time, O(1) memory, exactly one pass.

## Pitfalls
- The comparison is strict: values equal to the pivot stay on the right.
- The task asks for this exact scheme; another partition gives a different array.
