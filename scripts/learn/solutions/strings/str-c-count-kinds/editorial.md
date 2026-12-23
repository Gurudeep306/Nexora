## Intuition
Every character is a small number, its code. Letters, digits and the space each sit in known ranges of the ASCII table, so one look at the code tells you the kind.

## Approach
Walk the line once. For each character: `'a'…'z'` or `'A'…'Z'` is a letter, `'0'…'9'` a digit, `' '` a space, anything else "other". Keep four counters.

## Why it works
The ranges do not overlap and together with "other" they cover every character, so each character is counted exactly once.

## Complexity
Time $O(n)$, space $O(1)$ besides the line.

## Pitfalls
- Read the whole line, spaces included: reading a "word" stops at the first space.
- Strip the trailing `\r` some files carry, or it is counted as "other".
