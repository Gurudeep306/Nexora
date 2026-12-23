## Intuition
Each character is handled on its own: an uppercase letter becomes lowercase, a lowercase letter becomes uppercase, anything else stays.

## Approach
For each character: if 'A'..'Z', add 32 (or use `tolower`); if 'a'..'z', subtract 32 (or `toupper`); else keep it.

## Why it works
In ASCII, 'a' − 'A' = 32 for every letter, so the shift maps each letter to the same letter in the other case.

## Complexity
O(length of the line).

## Pitfalls
- Applying the shift to digits or punctuation corrupts them: test that the character is a letter first.
- Reading only up to the first space.
