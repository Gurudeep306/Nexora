## Intuition
Setting a whole node's range to x makes its sum x × (its length), whatever was there before. So a fully covered node takes the assignment at once and keeps a tag "set everything below to x". A newer assignment simply replaces an older tag.

## Approach
1. Each node keeps sum and a tag (has, val): when has is true, every value below is val.
2. apply(v, len, x): sum[v] = x · len, has[v] = true, val[v] = x.
3. push(v): if has[v], apply both children with val[v] (each with its own length) and clear has[v].
4. Update and query walk the tree as usual, pushing before going down and recomputing sum = left + right on the way back.

In the sample, after `1 2 4 0` the array is 1 0 0 0 5 and the sum is 6.

## Why it works
Assignments overwrite: two pending assignments on the same node are equivalent to the later one, so one tag is enough. A fully covered node's sum after the assignment is exactly x times its length, and pushing hands the same promise to the children before anyone reads them.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- x may be 0 or negative: keep a separate "has a tag" flag instead of using 0 to mean "no tag".
- Sums reach 2·10¹⁴: 64 bits.
