## Intuition
Two words are anagrams exactly when every letter appears the same number of times in both. One table of 26 counts: add for the first word, subtract for the second, and check that everything is back to zero.

## Approach
If the lengths differ, NO. Otherwise `cnt[c]++` for a, `cnt[c]--` for b; YES if all counts are 0.

## Why it works
After both passes, `cnt[c]` = (count in a) − (count in b). All zeros means equal counts for every letter, which is the definition of an anagram.

## Complexity
O(n) time, O(26) memory. Sorting both words and comparing also works, in O(n log n).

## Pitfalls
- Checking only that both words use the same *set* of letters: `aab` and `abb` share {a, b} but are not anagrams.
