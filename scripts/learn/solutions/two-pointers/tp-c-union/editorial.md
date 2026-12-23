## Intuition
Merge the two arrays, but only write a value when it differs from the last value written. Because the merge produces values in order, all copies of a value arrive together, so one check against the last output is enough.

## Approach
i = j = 0, out = []. Repeatedly take the smaller of A[i] and B[j] (or whichever array still has values), and append it if out is empty or its last value is different. Print the length, then the values.

For A = 1 1 1 and B = 1 2: the merge gives 1 1 1 1 2; keeping only changes gives 1 2.

## Why it works
The merge outputs every value of A and B in non-decreasing order (the merge lesson). In a sorted sequence equal values are next to each other, so comparing with the previous kept value removes exactly the repeats.

## Complexity
O(n + m) time, O(n + m) for the output.

## Pitfalls
- Comparing with the previous **input** value of the same array misses repeats that come from the other array.
- The answer always has at least one value, so both lines are always printed.
