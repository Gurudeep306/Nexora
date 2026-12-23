## Intuition
Sort the envelopes by width. Then a nesting chain is a sequence that is increasing in width, and we only need it to be strictly increasing in height too: an LIS on the heights. The catch is equal widths: two envelopes of the same width must never be chained. Sorting equal widths by height **descending** makes that automatic, because a strictly increasing run cannot take two of them.

## Approach
Sort by (w ascending, h descending). Run the O(n log n) strict LIS (lower bound) on the heights. Print its length.

(5,4) (6,4) (6,7) (2,3) → sorted (2,3) (5,4) (6,7) (6,4) → heights 3 4 7 4 → LIS 3.

## Why it works
After sorting, any strictly increasing run of heights takes at most one envelope per width (within a width the heights go down), so widths along it strictly increase: it is a valid chain. Conversely, any valid chain, listed by width, appears in this order and has strictly increasing heights. So the two lengths are equal.

## Complexity
$O(n \log n)$ time, $O(n)$ memory.

## Pitfalls
- Sorting equal widths by height ascending would let (6, 4) and (6, 7) chain: wrong.
- The O(n²) DP is too slow for $10^5$ envelopes.
