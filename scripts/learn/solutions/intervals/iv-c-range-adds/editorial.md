## Intuition
A difference array would need 2·10⁹ cells. But only 2n positions ever change: l (+w) and r + 1 (−w). Sort those positions, take prefix sums, and the value at any x is the prefix sum at the last change position ≤ x.

## Approach
Collect the changes: +w at l and −w at r + 1. Sort the distinct positions xs and add up the changes at each one; take running sums pref. For a query x, find i = (the number of positions ≤ x) − 1 by binary search. Print pref[i], or 0 if i = −1 (x is before every change).

For (1, 5, 3), (4, 10, −2), (−3, 0, 7): the changes are +7 at −3, −7 + 3 = −4 at 1, −2 at 4, −3 at 6 and +2 at 11. Running sums: 7, 3, 1, −2, 0. So x = 0 gives 7, x = 4 gives 1, x = 6 gives −2, x = 11 gives 0, and x = −4 gives 0.

## Why it works
The value at x is the sum of every change at a position ≤ x, because each operation adds w from l on and removes it from r + 1 on. Prefix sums over the sorted positions give exactly that sum at each change position, and the value stays the same until the next change.

## Complexity
O(n log n) to sort, O(log n) per query.

## Pitfalls
- Several changes can share a position: add them together before the prefix sum.
- Values reach 2·10¹⁴: use 64-bit integers.
- Use an upper bound (positions ≤ x), not a lower bound.
