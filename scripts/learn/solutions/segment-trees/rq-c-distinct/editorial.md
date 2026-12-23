## Intuition
Answer the queries offline, sorted by their right end. Sweep r from left to right and, for every value, mark only its **last** position seen so far. Then the distinct values in l … r are exactly the marks at positions ≥ l, a range sum in a Fenwick tree.

## Approach
1. Sort the queries by r (keep their original order for printing).
2. Sweep i = 1 … n: if a[i] was seen before at position p, add(p, −1); then add(i, +1) and remember last[a[i]] = i.
3. After processing i, answer every query with r = i: prefix(r) − prefix(l − 1).

For `1 2 1 3 2 2 4` at r = 6, the marks sit at positions 3 (value 1), 4 (3) and 6 (2); the query 2 6 counts all three.

## Why it works
After the sweep reaches r, each value that occurs in a[1 … r] has exactly one mark, at its last occurrence up to r. A value occurs in a[l … r] exactly when that last occurrence is ≥ l. So counting marks in l … r counts each distinct value once.

## Complexity
O((n + q) log n) plus sorting; O(n + q) memory. Values are looked up in a hash map (or compressed).

## Pitfalls
- Move the mark (−1 at the old position) before adding the new one.
- Print in the input order, not the sorted order.
