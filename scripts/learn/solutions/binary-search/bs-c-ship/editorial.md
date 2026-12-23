## Intuition
Choosing the best capacity directly is hard, but checking one capacity is easy: load packages in order, start a new day when the next one does not fit, and count the days. A bigger truck never needs more days, so "does capacity c fit in D days?" is no up to some point and yes after it. Binary search the first yes.

## Approach
The answer lies in [max(w), sum(w)]: anything smaller cannot carry the heaviest package, and sum(w) ships everything in one day. Use the first-true template with check(c) = days(c) ≤ D, where days(c) is the greedy count.

For 1 2 … 10 and D = 5: capacity 15 gives 1–5, 6–7, 8, 9, 10 (5 days); 14 needs 6 days. The answer is 15.

## Why it works
Greedy loading uses the fewest days for a given capacity: putting a package on a later day never lets later packages fit better. If capacity c works, any larger capacity also works, so the yes answers form a suffix of the range and the template finds its first element.

## Complexity
O(n log(sum w)) time: about 48 checks of O(n) each. O(n) memory.

## Pitfalls
- The sum reaches 2·10¹⁴: use 64-bit integers.
- Starting lo at 1 is also correct but needs extra care: a capacity below max(w) would loop on an unshippable package in the greedy.
- Packages keep their order: do not sort them.
