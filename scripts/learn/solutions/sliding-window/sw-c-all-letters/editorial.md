## Intuition
This is the minimum window where the target is "every letter that occurs in s". Count the kinds of letters first; then grow until the window holds all of them and shrink while it still does.

## Approach
kinds = number of different letters in s. Keep letter counts for the window and the number of kinds present. For each r: add s[r]; while all kinds are present, record r − l + 1 and remove s[l].

For "aabcbcdbca" (kinds a, b, c, d): the window "dbca" holds all four in 4 letters.

## Why it works
"Holds every kind" is monotone the other way: a window containing a valid window is valid. So for each r the shrink loop reaches the shortest valid window ending at r, recording it before it breaks.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- The target is the set of letters in s, not all 26 letters.
- A string of one repeated letter has answer 1.
