## Intuition
Two strings are anagrams exactly when every letter appears the same number of times in both. Count, then compare the counts.

## Approach
One array of 26 counters: add 1 for each letter of a, subtract 1 for each letter of b. They are anagrams when every counter ends at 0.

## Why it works
After both passes, counter k holds (count of letter k in a) − (count in b). All zeros means equal counts for every letter, which is the definition of a rearrangement.

## Complexity
Time $O(n + m)$, space $O(26)$. Sorting both and comparing also works, in $O(n \log n)$.

## Pitfalls
- Different lengths can never be anagrams (the counters show it too).
- Checking only that the same *letters* appear (as sets) says `aab` and `abb` are anagrams; they are not.
