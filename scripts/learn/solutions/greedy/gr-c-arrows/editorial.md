## Intuition
The balloon that ends first must be hit somewhere inside it. Shooting at its **end** hits it and also every other balloon that has started by then, which is as many as any point inside it can hit.

## Approach
Sort by end. Keep `x`, the position of the last arrow. If a balloon starts after x it is not burst: shoot a new arrow at its end. Count arrows.

## Why it works
The balloons that made us shoot do not overlap each other (each starts after the previous arrow, which sits at the previous trigger's end). Pairwise disjoint balloons need different arrows, so every plan needs at least as many arrows as we shot. And our plan bursts everything. So it is optimal.

## Complexity
$O(n \log n)$.

## Pitfalls
- Closed ranges: a balloon starting exactly at x **is** burst; shoot only when `start > x`.
- Coordinates go down to −10⁹, so start x below that.
