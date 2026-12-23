## Intuition
An anagram of p is any window of length |p| with the same letter counts. Slide a window of that length along s, keeping its 26 counts: each step adds one letter and drops one, so comparing counts is cheap.

## Approach
Count p into `need`. Count the first |p| letters of s into `win`. Track `diff` = number of letters whose counts differ. Slide: add s[i], drop s[i − m], updating diff for those two letters only. Each time diff = 0, record the window's start.

Example: s = `cbaebabacd`, p = `abc` → windows `cba` (0) and `bac` (6).

## Why it works
Two strings are anagrams exactly when all 26 counts agree, and diff counts the letters that disagree, kept exact by updating only the two letters that change.

## Complexity
O(|s| + 26) time, O(26) memory.

## Pitfalls
- Sorting each window is O(|s|·m log m).
- If |p| > |s| there are no windows: print −1.
