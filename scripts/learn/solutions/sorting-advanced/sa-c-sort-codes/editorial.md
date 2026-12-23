## Intuition
All codes have the same length, so dictionary order is decided character by character from the left. That is exactly what LSD radix sort builds when it runs stable passes from the **last** character to the first. A library string sort gives the same order.

## Approach
Either sort the strings with the library (comparison by characters, O(n L log n)), or do L stable bucket passes: for position p = L − 1 down to 0, distribute the codes into buckets by their character at p (in ASCII order) and collect the buckets in order.

For B2 A9 B1 0Z: by the last character, B1 B2 A9 0Z; by the first, 0Z A9 B1 B2.

## Why it works
After the pass on position p, the codes are sorted by their suffix from p onwards: the new character decides, and stability keeps the suffix order among codes that share it. After position 0 they are sorted by the whole code.

## Complexity
Radix: O(L · (n + 36)) time. Library sort: O(n L log n) in the worst case, also fine here.

## Pitfalls
- Digits come before capital letters in ASCII ('0' = 48, 'A' = 65).
- Every pass must be stable, or the earlier passes are lost.
