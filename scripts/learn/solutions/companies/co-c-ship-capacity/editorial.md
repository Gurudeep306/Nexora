## Intuition
If a capacity works, any bigger capacity also works. So "does capacity C fit in d days?" flips from no to yes exactly once as C grows, and binary search finds the flip. Checking one C is a simple greedy pass.

## Approach
`days(C)`: load parcels in order; when the next one would go over C, start a new day. Search C in [max weight, total weight]: if `days(mid) ≤ d`, the answer is ≤ mid; else it is > mid.

Example: weights 1..10, d = 5 → 15 works (1–5, 6–7, 8, 9, 10), 14 needs 6 days.

## Why it works
Greedy loading uses the fewest days for a given C: putting a parcel on today's truck never hurts later days. And days(C) never increases as C grows, so the yes-region is one block.

## Complexity
O(n log(total)) time, about 31 passes.

## Pitfalls
- The lower end is the heaviest parcel, not 1: a smaller truck can never carry it.
- The total weight reaches 2·10⁹: use 64-bit for sums and bounds.
