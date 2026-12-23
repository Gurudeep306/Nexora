## Intuition
A stretch a[i..j] has sum 0 exactly when P[j + 1] = P[i]. So the question is: do two prefix sums repeat?

## Approach
Walk the array with a running total p, starting with the set {0} (the empty prefix). Before adding p to the set, check whether it is already there: if yes, print YES.

For 4 2 −3 1 6: prefixes 0, 4, 6, 3, 4: 4 repeats, so 2 −3 1 sums to 0.

## Why it works
Equal prefix sums P[i] = P[j] with i < j mean a[i] + … + a[j − 1] = 0, and every zero-sum stretch gives such a pair. Including P[0] = 0 catches stretches that start at index 0.

## Complexity
O(n) expected time with a hash set (or O(n log n) by sorting the n + 1 prefix sums and looking for equal neighbours), O(n) memory.

## Pitfalls
- Forgetting the starting 0: the array 5 −5 would be missed.
- A single 0 in the array is a zero-sum stretch of length 1.
- Prefix sums reach 2·10¹⁴: 64-bit.
