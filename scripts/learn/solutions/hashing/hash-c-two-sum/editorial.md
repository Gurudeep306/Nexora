## Intuition
For each j, the partner it needs is fixed: t − a[j]. So the question "is there a pair ending at j?" is just "have I already seen t − a[j]?", which a map answers in O(1).

## Approach
Walk j from left to right with a map `pos[value] = first index`.
1. If t − a[j] is in the map, print `pos[t − a[j]] j` and stop.
2. Otherwise store a[j] in the map **only if it is not there yet** (keep the first index).

Print −1 if the walk ends.

For 8 3 11 6 2 9 4 12 5 and t = 21: at j = 5 (value 9) we need 12, not seen; at j = 7 (value 12) we need 9, seen at index 5, so print `5 7`.

## Why it works
The walk stops at the smallest j that has a partner before it. Among the partners, the smallest index is the first occurrence of t − a[j], which is exactly what the map keeps. Checking before inserting stops a[j] pairing with itself.

## Complexity
O(n) expected time, O(n) memory. The brute force over all pairs is O(n²).

## Pitfalls
- Insert after the check, or 5 + 5 = 10 matches index j with itself.
- Overwriting `pos` with later indices breaks the "smallest i" rule.
- t − a[j] can reach 3·10⁹: use 64-bit integers.
