## Intuition
Adding x to a whole range shifts its minimum by exactly x. So a node that lies fully inside an update can take the change at once (minimum += x) and keep a tag "my children still owe +x", without visiting the leaves below. Any walk that goes below a tagged node pushes the tag down first.

## Approach
1. Each node keeps mn (the minimum of its range, with every tag at or above it applied) and lz (the add its children still owe).
2. apply(v, x): mn[v] += x, lz[v] += x. push(v): apply both children with lz[v], then lz[v] = 0.
3. Update l r x: outside → return; fully inside → apply and return; otherwise push, recurse, and set mn[v] = min of the children.
4. Query l r: outside → +∞; fully inside → mn[v]; otherwise push and combine the children.

In the sample, after `1 2 4 5` the values are 5 8 12 14 6 4 and the minimum of 1 … 4 is 5.

## Why it works
Invariant: mn[v] is the true minimum of v's range once all tags above v are applied. An add on a fully covered node changes every value in it by x, so the minimum changes by x, and the tag records what its children have not seen yet. Pushing before descending keeps the invariant for every node a walk reads.

## Complexity
O(n) build, O(log n) per operation (the same nodes as a plain query, each visited once).

## Pitfalls
- Push in the query as well as in the update.
- Values reach 2·10¹⁴: 64-bit minimums and tags.
