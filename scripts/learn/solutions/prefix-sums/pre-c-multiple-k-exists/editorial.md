## Intuition
A multiple of k between prefix positions i < j means P[i] ≡ P[j] (mod k). The extra rule "length at least 2" means j − i ≥ 2. To make that as easy as possible, remember the **first** position of each remainder: it gives the longest stretch ending at j.

## Approach
Store `first[r]` for each remainder, with `first[0] = −1` (the empty prefix, before index 0). For each index j, update r = (r + a[j]) mod k. If r was seen before and j − first[r] ≥ 2, print YES; if r is new, record first[r] = j. At the end print NO.

For 23 2 4 6 7 with k = 6: remainders 5, 1, 5: j = 2 meets first[5] = 0, length 2: YES (2 + 4 = 6).

## Why it works
For a fixed j, the stretch ending at j is longest when its left end is the earliest position with the same remainder. If even that is shorter than 2, no other works. Never overwriting `first` keeps the earliest.

## Complexity
O(n) expected with a hash map, O(n) memory. (Sorting (remainder, position) pairs and comparing each group's first and last position also works in O(n log n).)

## Pitfalls
- Overwriting `first[r]` with later positions loses the long stretch.
- Two zeros in a row make sum 0, a multiple of every k: YES.
- A single value equal to k is length 1 and does not count.
