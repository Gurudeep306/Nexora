## Intuition
The last letter of a reading uses either the last digit alone or the last two digits together. So the ways to read the first i digits = (ways for i − 1, if digit i is not 0) + (ways for i − 2, if the last two digits form 10..26). Only the two previous answers are needed.

## Approach
`prev2` = ways for the empty prefix = 1; `prev1` = ways for the first digit (1, or 0 if it is '0'). For i = 1..n−1: `cur = (s[i] ≠ '0' ? prev1 : 0) + (s[i−1..i] in 10..26 ? prev2 : 0)`, mod 10⁹ + 7. Shift.

Example: `226` → 1, 2 (2·2, 22), 3 (2·2·6, 22·6, 2·26).

## Why it works
Each reading is split by its last letter into exactly one of the two cases, and each case is a reading of a shorter prefix, so the counts add without overlap.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- `0` alone has no letter, and `06` is not 6: a two-digit part must start with 1 or 2.
- A string with a 0 that cannot join its previous digit (`30`, `100`) has 0 readings; the recurrence handles it.
