## Intuition
In ASCII, `'A'` is 65 and `'a'` is 97: every lowercase letter sits exactly 32 above its uppercase partner. Toggling the case is adding or taking away 32.

## Approach
For each character: if it is in `'a'…'z'`, subtract 32 (`c - 'a' + 'A'`); if it is in `'A'…'Z'`, add 32. Leave everything else alone. Build the answer in a character array or a builder.

## Why it works
The two letter ranges are each 26 consecutive codes, in the same order, 32 apart, so the shift maps each letter to its partner and never touches other characters.

## Complexity
Time $O(n)$, space $O(n)$ for the output.

## Pitfalls
- Check the range before shifting: `'['` or `'@'` are not letters.
- Write `c - 'a' + 'A'` rather than a bare 32 if it reads more clearly; it is the same number.
