## Intuition
A permutation of p is an anagram of p, so this is the anagram search that stops at the first match: a window of |p| letters and a counter of how many letters have the right count.

## Approach
If |p| > |s|, print NO. Otherwise slide a window of |p| letters with need and have counts and the ok counter (letters whose counts agree). As soon as ok = 26, print YES. If the scan ends, print NO.

For s = "eidbaooo" and p = "ab": the window "ba" at index 3 matches, so YES.

## Why it works
Same invariant as the anagram search: ok counts the letters whose window count equals p's count, and only the entering and leaving letters can change. All 26 agreeing means the window is a rearrangement of p.

## Complexity
O(|s| + |p|) time, O(26) memory.

## Pitfalls
- p longer than s must give NO, not an index error.
- Sorting every window costs O(n · m log m).
