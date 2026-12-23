## Intuition
Two words are rearrangements of each other exactly when every letter appears the same number of times in both. Sorting both and comparing works in O(n log n); counting letters is O(n).

## Approach
Count each letter of the first word (+1) and of the second (−1) in an array of 26. The answer is `YES` if every count ends at 0.

## Why it works
After the two passes, count[c] = (times c is in the first word) − (times c is in the second). All zero means equal counts for every letter, which is the definition of a rearrangement.

## Complexity
O(n) time, O(1) extra memory (26 counters).

## Pitfalls
- Different lengths can never match; the counts catch this automatically.
- Read whole lines and strip the newline (and a possible `\r`) before counting.
