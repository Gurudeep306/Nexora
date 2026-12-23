## Intuition
Keeping as many talks as possible is the same as cancelling as few as possible: cancelled = n − kept.

## Approach
Run interval scheduling (sort by end, take when `start ≥ last end`) and print `n − count`.

## Why it works
A set of talks with no overlaps is exactly what interval scheduling maximises. Any valid cancellation leaves such a set, so the fewest cancellations is n minus the largest such set.

## Complexity
$O(n \log n)$.

## Pitfalls
- Half-open: [1, 2) and [2, 3) do not overlap.
- Sorting by start and dropping the longer of two clashing intervals also works, but it is easy to get wrong; the end-sort is simpler.
