## Intuition
gcd is associative, so it can be a segment tree's combine. With updates a sparse table is useless (it would need rebuilding), but a segment tree recomputes only the log n nodes above the changed leaf.

## Approach
1. Leaf: a[i]. Inner node: gcd(left, right).
2. Point set: change the leaf and recompute its ancestors.
3. Range query: combine the stored gcds of the O(log n) nodes that cover l … r; the identity for nodes outside is 0, because gcd(0, x) = x.

In the sample, after setting a[4] = 30 the gcd of 12 18 24 30 is 6.

## Why it works
gcd(x, gcd(y, z)) = gcd(gcd(x, y), z), so the gcd of a range can be split at any point and the parts combined, which is exactly what the query does.

## Complexity
O(n) gcd calls to build; O(log n) nodes per operation, each a gcd of O(log 10⁹) steps.

## Pitfalls
- Use 0 as the "outside" value, not 1: gcd(1, x) = 1 would ruin every answer.
- Recursion depth is only about 18, so a recursive tree is safe in every language.
