## Intuition
Offline again: sort both the values and the queries by size. Sweep x upwards and switch on each position whose value is ≤ x. When a query's x is reached, the positions switched on are exactly the values ≤ x, and the answer is a range count in a Fenwick tree over positions.

## Approach
1. Sort the positions by a[i]; sort the queries by x.
2. For each query in that order: switch on (add(i, 1)) every not yet added position with a[i] ≤ x; then answer prefix(r) − prefix(l − 1).
3. Print the answers in the input order.

For `5 1 4 2 8 3` and the query 1 6 3, the positions of 1, 2 and 3 are on: 3.

## Why it works
When a query with bound x is answered, a position is on exactly when its value is ≤ x (all such positions come before any larger one in the sorted order, and nothing larger has been added yet because queries are taken in increasing x). Counting ons in l … r is the answer.

## Complexity
O((n + q) log n) plus two sorts; O(n + q) memory. A merge sort tree answers it online in O(log² n) per query.

## Pitfalls
- "At most x" includes equality: add while a[i] ≤ x, not <.
- Keep a pointer into the sorted values; never restart it per query.
