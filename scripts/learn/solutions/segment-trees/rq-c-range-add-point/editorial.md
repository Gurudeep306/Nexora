## Intuition
Store differences instead of values: d[i] = a[i] − a[i − 1]. A range add touches only two differences (+x at l, −x at r + 1), and a[i] is the prefix sum d[1] + … + d[i]. A Fenwick tree over d makes both operations O(log n).

## Approach
1. Fenwick tree over d: for every i, add(i, a[i]) and add(i + 1, −a[i]) (or build d directly).
2. `1 l r x`: add(l, x) and add(r + 1, −x) (skip r + 1 > n).
3. `2 i`: print prefix(i).

In the sample, after `1 2 4 3` the value at 3 is 6 + 3 = 9.

## Why it works
prefix(i) = d[1] + … + d[i] telescopes to a[i]. An update l r x adds x to prefix(i) exactly when l ≤ i (the +x is included) and i < r + 1 (the −x is not), that is, for l ≤ i ≤ r.

## Complexity
O((n + q) log n) time, O(n) memory.

## Pitfalls
- The tree needs index n + 1, or guard the second add.
- Values reach 10⁹ + 2·10⁵ × 10⁹ ≈ 2·10¹⁴: use 64 bits.
