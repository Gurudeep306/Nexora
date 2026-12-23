## Intuition
If s[l..r] contains a, b and c, so does every longer substring ending at r. So for each r, find the largest start that still works; every start up to it works too.

## Approach
For each r: add s[r] to the counts. While the window holds all three letters, remove s[l] and move l. Now s[l..r] is missing a letter, but every start 0, 1, …, l − 1 gave a valid substring ending at r: add l.

For "abcabc": the additions are 0, 0, 1, 2, 3, 4, so 10 substrings.

## Why it works
After the loop, l is one past the largest valid start for this r (the loop removed letters while the window stayed valid). Starts before that only add letters, so they stay valid; starts from l on are missing a letter. Since l never decreases, the shrinking is O(n) overall.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Add l, not r − l + 1: here the valid starts are the ones before l.
- The count reaches about 2·10¹⁰: 64-bit.
