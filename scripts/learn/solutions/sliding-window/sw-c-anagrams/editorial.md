## Intuition
Two strings are anagrams when their letter counts are equal. Slide a window of |p| letters over s; each slide changes two counts. Keep the number of letters whose count in the window already equals their count in p, and the window is an anagram when all 26 agree.

## Approach
need = counts of p; have = counts of the window; ok = number of letters c with have[c] = need[c] (initially 26 for an empty window minus the letters p uses). When a count changes, update ok: it gains one if the count becomes equal, loses one if it was equal. After the window reaches length |p|, report r − |p| + 1 whenever ok = 26.

For s = "cbaebabacd" and p = "abc": the windows at 0 ("cba") and 6 ("bac") match.

## Why it works
ok always counts the letters whose window count equals the target count, because only the two letters that move can change their status. ok = 26 means every count is equal, which is the definition of an anagram.

## Complexity
O(|s| + |p|) time, O(26) memory.

## Pitfalls
- p longer than s: no window exists; print 0.
- Comparing two full count arrays each step is O(26 · n): fine here, but the ok counter is the general trick.
