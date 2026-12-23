## Intuition
Put every value in a hash set. A run of consecutive numbers starts at a value x whose x − 1 is absent. Only from such starts, count upwards x, x + 1, … while they are present.

## Approach
For each x in the set: if `x − 1` is not in the set, walk y = x, x + 1, … while present; the run length is y − x + 1. Keep the best.

In C, sort and scan: skip repeats, extend the run when a value is one more than the previous, reset otherwise.

Example: `100 4 200 1 3 2` → run 1, 2, 3, 4 → 4.

## Why it works
Every run has exactly one start, and the inner walk only runs from starts, so each value is visited at most twice in total.

## Complexity
O(n) expected with hashing; O(n log n) with sorting.

## Pitfalls
- Walking from every value (not only starts) is O(n²) on a long run.
- Repeats must count once: `2 2 2` is a run of 1.
