## Intuition
Look at each character once. Letters split into vowels and consonants; everything else is ignored. Lowering the case first halves the checks.

## Approach
For each character c: if it is a letter, lower it; if it is one of a, e, i, o, u, add to vowels, else to consonants.

Example: `Placement Season 2026!` → vowels a, e, e, e, a, o (6), consonants 9.

## Why it works
Every letter is exactly one of the two kinds; non-letters are skipped by the letter test.

## Complexity
O(length of the line).

## Pitfalls
- Counting "not a vowel" as a consonant counts spaces, digits and punctuation too.
- Reading with a word-by-word input stops at the first space: read the whole line.
