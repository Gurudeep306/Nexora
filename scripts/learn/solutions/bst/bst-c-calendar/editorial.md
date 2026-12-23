## Intuition
Keep the accepted bookings sorted by start. A new booking [s, e) can only clash with two of them: the last booking that starts at or before s (it must end by s), and the first booking that starts after s (it must start at or after e). Both are ordered-set lookups: a floor and a ceiling.

## Approach
For each booking [s, e):
1. Find the booking with the largest start ≤ s (floor). If it ends after s, reject.
2. Find the booking with the smallest start ≥ s (ceiling). If it starts before e, reject.
3. Otherwise accept and insert it.

C++ `map` and Java `TreeMap` do both lookups in O(log n). Python, JavaScript and C keep two parallel sorted arrays (starts and ends) and binary-search them; inserting into an array costs O(n), which is fine for 2·10⁴ bookings.

Sample: [10, 20) yes; [15, 25) starts inside [10, 20), no; [20, 30) yes (20 is not inside [10, 20)); [5, 10) ends exactly when [10, 20) starts: yes.

## Why it works
Accepted bookings never overlap, so sorted by start they are also sorted by end. Any booking that overlaps [s, e) either starts at or before s (and then the latest such one ends last) or starts inside [s, e) (and then the earliest one after s starts first). Checking those two covers every case.

## Complexity
O(log n) per booking with a tree map; O(n) per accepted booking with sorted arrays.

## Pitfalls
- Half-open intervals: touching ends are allowed.
- A rejected booking must not be inserted.
