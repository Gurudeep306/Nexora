## Intuition
A single value is a sorted run. Merging two neighbouring runs of length w gives a sorted run of length 2w. Doubling w each round sorts the array in ⌈log₂ n⌉ rounds, with no recursion.

## Approach
For w = 1, 2, 4, … while w < n: walk lo = 0, 2w, 4w, … and merge a[lo .. lo + w − 1] with a[lo + w .. lo + 2w − 1], clipping both ends at n (the right part may be short or empty). Write the merged runs into a new array, print it, and use it for the next round.

For 6 3 8 1 7 2 5 4: round 1 gives 3 6 1 8 2 7 4 5, round 2 gives 1 3 6 8 2 4 5 7, round 3 gives 1 2 3 4 5 6 7 8.

## Why it works
Invariant: before the round with width w, every block a[k·w .. (k + 1)·w − 1] is sorted. Merging pairs of these blocks makes every block of width 2w sorted. Once w ≥ n, the single block is the whole array.

## Complexity
Each round touches all n values: O(n) per round, O(n log n) in total. Printing is O(n log n) numbers.

## Pitfalls
- The last run can be shorter than w, or have no partner at all; clip with min(lo + w, n) and min(lo + 2w, n).
- Take from the left run on ties so the order of equal values matches the expected output.
